"""Ed25519 (RFC 8032) in plain Python, so the project needs no dependencies.

Not constant time. Fine for checking public signatures and for scripted test
players; real players sign in their browser with WebCrypto instead.
"""
from functools import lru_cache
from hashlib import sha512

P = 2**255 - 19
L = 2**252 + 27742317777372353535851937790883648493
D = -121665 * pow(121666, P - 2, P) % P
I = pow(2, (P - 1) // 4, P)


def _recover_x(y, sign):
    if y >= P:
        return None
    x2 = (y * y - 1) * pow(D * y * y + 1, P - 2, P) % P
    if x2 == 0:
        return None if sign else 0
    x = pow(x2, (P + 3) // 8, P)
    if (x * x - x2) % P:
        x = x * I % P
    if (x * x - x2) % P:
        return None
    return P - x if (x & 1) != sign else x


_Y = 4 * pow(5, P - 2, P) % P
_X = _recover_x(_Y, 0)
BASE = (_X, _Y, 1, _X * _Y % P)


ZERO = (0, 1, 1, 0)


def _add(p, q):
    a = (p[1] - p[0]) * (q[1] - q[0]) % P
    b = (p[1] + p[0]) * (q[1] + q[0]) % P
    c = 2 * p[3] * q[3] * D % P
    d = 2 * p[2] * q[2] % P
    e, f, g, h = b - a, d - c, d + c, b + a
    return e * f % P, g * h % P, f * g % P, e * h % P


def _mul(n, p):
    q = ZERO
    while n:
        if n & 1:
            q = _add(q, p)
        p = _add(p, p)
        n >>= 1
    return q


def _pack(p):
    inverse = pow(p[2], P - 2, P)
    x, y = p[0] * inverse % P, p[1] * inverse % P
    return (y | (x & 1) << 255).to_bytes(32, "little")


def _unpack(data):
    y = int.from_bytes(data, "little")
    sign, y = y >> 255, y & (1 << 255) - 1
    x = _recover_x(y, sign)
    return None if x is None else (x, y, 1, x * y % P)


def _hash(*parts):
    return int.from_bytes(sha512(b"".join(parts)).digest(), "little")


def _expand(secret):
    digest = sha512(secret).digest()
    a = int.from_bytes(digest[:32], "little")
    return a & ((1 << 254) - 8) | 1 << 254, digest[32:]


def public_key(secret):
    return _pack(_mul(_expand(secret)[0], BASE))


def sign(secret, message):
    a, prefix = _expand(secret)
    public = _pack(_mul(a, BASE))
    r = _hash(prefix, message) % L
    point = _pack(_mul(r, BASE))
    s = (r + _hash(point, public, message) * a) % L
    return point + s.to_bytes(32, "little")


@lru_cache(4096)
def valid_key(public):
    """Only points of the large prime order. With other points, libraries disagree about
    which signatures are valid, and the two audits have to agree."""
    point = _unpack(public) if len(public) == 32 else None
    return point is not None and _pack(_mul(L, point)) == _pack(ZERO) != public


@lru_cache(4096)
def verify(public, message, signature):
    if len(public) != 32 or len(signature) != 64:
        return False
    # With a good key only one odd signature is left that libraries disagree about: its first half
    # is the neutral point. An honest signer never makes it.
    if not valid_key(public) or signature[:32] == _pack(ZERO):
        return False
    a, r = _unpack(public), _unpack(signature[:32])
    s = int.from_bytes(signature[32:], "little")
    if r is None or s >= L:
        return False
    k = _hash(signature[:32], public, message) % L
    return _pack(_mul(s, BASE)) == _pack(_add(r, _mul(k, a)))
