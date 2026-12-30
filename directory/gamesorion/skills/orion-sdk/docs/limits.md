---
title: Limits
group: Reference
description: Sizes, speeds and times in one place.
keywords: quota rate size maximum throttle
---

A call over a limit fails with a [code](errors.md). Nothing is cut off silently.

## Calls

| What | Limit |
| --- | --- |
| All calls together | 40 in 10 seconds, 4 at the same time |
| Calls waiting in the SDK | 8 |
| Time for an answer | 20 seconds |
| Size of a call | 64 KB, more for saves |

Load what you need one after another, not all at once at the start.

## Saves and statistics

| What | Limit |
| --- | --- |
| A save | 1 MB per player and game |
| Loads, and saves | 100 each in five minutes |
| Copy on the device when a save is too large | 2 MB |
| Statistics | 64 numbers, 10 KB |
| Statistics calls | 60 per minute for each method |

## Players and leaderboards

| What | Limit |
| --- | --- |
| Public data | 16 KB per player |
| Saving public data | Once per second |
| Players in one `players.get()` | 10 |
| Leaderboards | 20 per game |
| Entries in one request | 100 best, and 10 above and below the player |
| `extraData` | 256 bytes |

## Friends

| What | Limit |
| --- | --- |
| Reading friends, inbox and launch, and joining rooms | 60 per minute together |
| Answering, claiming and canceling | 60 per minute |
| Sending gifts, help, challenges and invitations | 60 per hour together |
| Each gift, help or challenge | The `daily` number in your settings, 1 to 20 |
| Time to claim a gift | 30 days |
| Time to answer a help request | 3 days |
| Time to collect help, or see a challenge's result | 7 days |
| Time to answer a challenge | The `hours` in your settings, 1 to 168 |
| Time to answer a battle | 10 to 600 seconds |
| Time to open an accepted battle | 10 minutes |

## Rooms

| What | Limit |
| --- | --- |
| Players | 2 to 8 |
| A message | 4 KB |
| Messages from one player | 20 per second |
| Place kept after a lost connection | 30 seconds |
| Coming back to a room | 12 hours after the invitation |

All games share a daily allowance for rooms. When it is used up, `room.join()` fails with `ROOM_BUSY` until midnight UTC.

## Settings and files

| What | Limit |
| --- | --- |
| Flags | 64, up to 1,024 characters each, 24 KB in total |
| Gifts, help and challenges | 20 of each |
| ZIP | 50 MB, unpacked 250 MB |
| Files in a ZIP | 1,000, up to 100 MB each |
| Images | WebP or AVIF, 1.5 MB each |
| Videos | MP4 or WebM, 10 MB, 10 seconds and 1080p each |
| Advertising videos | 2 per language |
| Storage per team | 2 GB, or 4 GB for verified teams, while Games Orion has space |
| New ZIP uploads per team | 5 a day, or 20 for verified teams. The day starts at midnight UTC |
