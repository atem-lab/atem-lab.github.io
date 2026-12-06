#!/usr/bin/env python3
"""Says whether two PNGs differ by rendering noise only (scripts/kit.sh asks it before replacing an icon):

    python3 scripts/noise.py OLD.png NEW.png

Exit 0: the same size, and no channel of any pixel differs by more than 2 (keep the old file: a redraw that differs
by noise only would give it a new ?v= and every link preview a new address for nothing). Exit 1: they differ.
Exit 2: one can't be read here (not a PNG, interlaced, or a kind this doesn't decode): compare the bytes instead.
Plain Python (zlib), no PIL.
"""
import struct
import sys
import zlib

MAX = 2


class Unreadable(Exception):
    pass


def decode(path):
    """(width, height, rows): each row a bytes of RGBA (8 bits per channel)."""
    data = open(path, 'rb').read()
    if data[:8] != b'\x89PNG\r\n\x1a\n':
        raise Unreadable(f'{path}: not a PNG')
    at, idat, plte, trns, ihdr = 8, [], None, None, None
    while at < len(data):
        n, kind = struct.unpack('>I4s', data[at:at + 8])
        body = data[at + 8:at + 8 + n]
        at += 12 + n
        if kind == b'IHDR':
            ihdr = struct.unpack('>IIBBBBB', body)
        elif kind == b'PLTE':
            plte = body
        elif kind == b'tRNS':
            trns = body
        elif kind == b'IDAT':
            idat.append(body)
        elif kind == b'IEND':
            break
    if not ihdr:
        raise Unreadable(f'{path}: no IHDR')
    w, h, depth, color, _, _, interlace = ihdr
    channels = {0: 1, 2: 3, 3: 1, 4: 2, 6: 4}.get(color)
    if channels is None or depth != 8 or interlace:
        raise Unreadable(f'{path}: colour type {color}, depth {depth}, interlace {interlace}: not decoded here')
    raw = zlib.decompress(b''.join(idat))
    bpp, stride = channels, w * channels
    rows, prev = [], bytearray(stride)
    for y in range(h):
        f = raw[y * (stride + 1)]
        line = bytearray(raw[y * (stride + 1) + 1:(y + 1) * (stride + 1)])
        for i in range(stride):
            a = line[i - bpp] if i >= bpp else 0
            b = prev[i]
            c = prev[i - bpp] if i >= bpp else 0
            if f == 1:
                line[i] = (line[i] + a) & 255
            elif f == 2:
                line[i] = (line[i] + b) & 255
            elif f == 3:
                line[i] = (line[i] + (a + b) // 2) & 255
            elif f == 4:
                p = a + b - c
                pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
                line[i] = (line[i] + (a if pa <= pb and pa <= pc else b if pb <= pc else c)) & 255
            elif f != 0:
                raise Unreadable(f'{path}: filter {f}')
        prev = line
        if color == 6:
            rows.append(bytes(line))
        elif color == 2:
            rows.append(b''.join(bytes(line[i:i + 3]) + b'\xff' for i in range(0, stride, 3)))
        elif color == 0:
            rows.append(b''.join(bytes((v, v, v, 255)) for v in line))
        elif color == 4:
            rows.append(b''.join(bytes((line[i], line[i], line[i], line[i + 1])) for i in range(0, stride, 2)))
        else:
            if plte is None:
                raise Unreadable(f'{path}: palette image without PLTE')
            alpha = trns or b''
            rows.append(b''.join(plte[3 * v:3 * v + 3] + bytes((alpha[v] if v < len(alpha) else 255,)) for v in line))
    return w, h, rows


def main(args):
    if len(args) != 2:
        print(__doc__, file=sys.stderr)
        return 2
    try:
        (w1, h1, a), (w2, h2, b) = decode(args[0]), decode(args[1])
    except (Unreadable, OSError, zlib.error, struct.error) as e:
        print(f'noise.py: {e}', file=sys.stderr)
        return 2
    if (w1, h1) != (w2, h2):
        return 1
    worst = max((max(abs(x - y) for x, y in zip(r1, r2)) for r1, r2 in zip(a, b) if r1 != r2), default=0)
    return 0 if worst <= MAX else 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
