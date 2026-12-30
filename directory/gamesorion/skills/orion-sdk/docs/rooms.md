---
title: Live rooms
group: Playing together
description: Play together in real time by exchanging small messages.
keywords: multiplayer realtime network websocket host messages peer coop
---

Everyone who joins with the same battle or invitation meets in one room. Players send each other small messages, and Orion passes them on. There is no game server, so your game decides what the messages mean. Check `capabilities.rooms` first.

```js
if (context.capabilities.rooms) {
  sdk.room.on('join', (player) => game.addPlayer(player));
  sdk.room.on('leave', (player) => game.removePlayer(player.id));
  sdk.room.on('message', ({ from, data }) => {
    if (isValidMove(data)) game.apply(from, data);
  });

  const room = await sdk.room.join(battle.id);
  room.players.forEach((player) => game.addPlayer(player));
  sdk.room.send({ x: 12, y: 4 });
}
```

## sdk.room.join(itemId) {0.8.0}

Joins the room of a [battle or invitation](battles.md), and leaves any earlier room. `itemId` comes from `battles.invite()`, `social.getLaunch()`, the inbox or the `invited` event. Resolves with the room:

| Field | Meaning |
| --- | --- |
| `you` | Your own ID |
| `host` | ID of one player, chosen by Orion |
| `maxPlayers` | 2, or the number in your [settings](settings.md#friends), up to 8 |
| `players` | List of `{ id, name, photo, connected }`, with you in it |

| Error | Why | What to do |
| --- | --- | --- |
| `ROOM_FULL` | Everyone's place is taken | Tell the player |
| `ROOM_CLOSED` | The invitation ran out, or the room was ended | Send a new invitation |
| `ROOM_BUSY` | Orion's rooms are used up for today, until midnight UTC | Offer a mode without rooms |

## sdk.room.current() {0.8.0}

Returns the room as it is now, or `null` outside a room. It is always up to date.

## sdk.room.send(data) {0.8.0}

Sends JSON to everyone else in the room. It returns nothing and throws right away when something is wrong:

| Error | Why |
| --- | --- |
| `NOT_IN_ROOM` | You haven't joined, or the room has closed |
| `TOO_LARGE` | More than 4 KB |
| `RATE_LIMITED` | More than 20 messages in a second |

Messages arrive in order, but not always. What is sent while a player reconnects is lost for that player. So send whole states or positions, not changes that must all arrive. For moves in a turn-based game, number them and let the other side ask for missing ones.

## sdk.room.leave() {0.8.0}

Leaves for good. The others get `leave`. You can join again with the same ID while the room is open.

## sdk.room.on(name, listener) {0.8.0}

| Event | Data | Meaning |
| --- | --- | --- |
| `join` | player | Someone came in |
| `away` | player | Lost the connection. Their place is kept for 30 seconds |
| `back` | player | Connected again |
| `leave` | player | Gone |
| `host` | `{ id }` | Another player is the host now |
| `message` | `{ from, data }` | A message from another player |
| `closed` | `{ reason }` | You are out of the room |

Returns a function that removes the listener. Add the listeners before you call `join()`, so you don't miss a message.

The SDK reconnects by itself. Your own player is also reported as `away` and `back`. Stop the game on `closed`, not on `away`.

| Reason | Meaning |
| --- | --- |
| `disconnected` | The connection didn't come back in time |
| `replaced` | The player opened the game in another tab |
| `busy` | Orion's rooms are used up for today |
| `ended` | The room was closed |
| `removed` | Your game sent messages that are too large or too many |

## Let the host decide

Two devices never see everything at the same moment. Let one of them decide what must be the same for all, such as the start, the level or who was first. Orion names one player as `host`, and another one when the host leaves.

```js
const isHost = () => sdk.room.current()?.host === sdk.room.current()?.you;

if (isHost()) sdk.room.send({ type: 'start', seed: 4821 });
```

## Don't trust messages

A message comes from another player's device, and Orion checks only its size and speed.

- Check the type and range of every field.
- Calculate the other player's score from their moves. Don't take it from a message.
- Give nothing of value for what a message says.
- Don't use rooms for chat or any free text. Such games are not accepted.

## A room's life

A room opens with its first player and is forgotten when the last one is gone. An accepted invitation lets its players come back to the room for 12 hours. For a rematch, stay in the same room.
