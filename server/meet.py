"""Optional in-memory multiplayer pilot. Bind behind TLS, never log positions."""
import asyncio
import json
import os
import secrets
import time
from websockets.asyncio.server import serve
from websockets.exceptions import ConnectionClosed

players = {}


async def session(ws):
    if len(players) >= 100:
        await ws.close(1013)
        return
    uid = secrets.token_hex(6)
    players[ws] = None
    last = wave_until = 0
    try:
        async for raw in ws:
            now = time.monotonic()
            if now - last < .08:
                continue
            last = now
            try:
                world, x, y, wave = json.loads(raw)
                if (world not in ("cat", "dog", "small", "trip")
                        or type(x) is not int or type(y) is not int
                        or abs(x) > 18000000 or abs(y) > 9000000
                        or type(wave) is not bool):
                    break
            except (ValueError, TypeError):
                break
            if wave and now > wave_until + 2:
                wave_until = now + 3
            players[ws] = uid, world, x, y, wave_until
    except ConnectionClosed:
        pass
    finally:
        players.pop(ws, None)


async def publish():
    while True:
        await asyncio.sleep(.3)
        now = time.monotonic()
        for ws, me in list(players.items()):
            if not me or ws.transport.get_write_buffer_size() > 8192:
                continue
            visible = [[uid, w, x, y, until > now]
                       for uid, w, x, y, until in filter(None, list(players.values())) if uid != me[0]
                       and (x-me[2])**2 + (y-me[3])**2 <= 120**2][:20]
            try:
                await asyncio.wait_for(ws.send(json.dumps(visible)), .2)
            except (ConnectionClosed, TimeoutError):
                players.pop(ws, None)


async def main():
    async with serve(session, "127.0.0.1", 8765, origins=[os.environ["GAME_ORIGIN"]],
                     compression=None, max_size=128, max_queue=4):
        await publish()


if __name__ == "__main__":
    asyncio.run(main())
