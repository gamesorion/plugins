export interface OrionContext {
  protocol: 1;
  platform: 'orion';
  appId: number;
  locale: string;
  mode: 'preview' | 'public';
  paused: boolean;
  serverTime?: number;
  payload?: string;
  deviceType?: 'desktop' | 'mobile' | 'tablet' | 'tv';
  capabilities: {
    cloudSaves: boolean;
    localSaves?: boolean;
    deviceRecovery?: boolean;
    ads: boolean;
    payments: boolean;
    leaderboards: boolean;
    stats?: boolean;
    remoteConfig?: boolean;
    serverTime?: boolean;
    auth?: boolean;
    players?: boolean;
    /** Friends, gifts, help, challenges and invitations. Off for guests. */
    social?: boolean;
    /** Live rooms behind battles and invitations. */
    rooms?: boolean;
  };
}
export interface RoomPlayer {
  /** The same ID as in `friends` and `players`. */
  id: string;
  name: string;
  photo: string | null;
  /** False for up to 30 seconds after a lost connection. */
  connected: boolean;
}
export interface OrionRoom {
  /** Your own ID in `players`. */
  you: string;
  /** One player chosen by Orion, for games where one side decides. */
  host: string;
  maxPlayers: number;
  players: RoomPlayer[];
}
/** A friend of the player who has also played this game. */
export interface OrionFriend {
  /** The same ID as in `players` and on leaderboards. Only valid in this game. */
  id: string;
  name: string;
  photo: string | null;
  /** Null when hidden by the friend or currently unknown. */
  online: boolean | null;
  playingThisGame: boolean | null;
  /** ISO time. Null in previews. */
  lastPlayedAt: string | null;
}
export interface SocialItem {
  id: string;
  kind: 'gift' | 'help' | 'challenge' | 'battle' | 'invite';
  /** The gift, help or challenge ID from the SDK settings. */
  name: string;
  direction: 'sent' | 'received';
  /**
   * `open` waits for the receiver, `answered` for the sender, `done` is finished.
   * `canceled` appears only for a battle you sent that was declined, canceled or replaced.
   */
  status: 'open' | 'answered' | 'done' | 'canceled';
  friend: { id: string; name: string; photo: string | null };
  /** Challenges only. Reported by the game, so never a proof of anything. */
  score?: number | null;
  friendScore?: number | null;
  createdAt: string;
  expiresAt: string;
}
export interface OrionPlayer {
  id: string | null;
  name: string;
  isAuthorized: boolean;
}
/** The part of a player's data that others in the same game can read. */
export interface PublicPlayer {
  id: string;
  /** Unique in the game and always made by Orion. */
  name: string;
  avatar: string;
  data: Record<string, unknown> | null;
}
export interface OrionSave {
  revision: number;
  data: Record<string, unknown> | null;
}
export class OrionError extends Error {
  constructor(code: string, message: string);
  code: string;
}
export interface OrionPlayerAPI {
  getUniqueID(): string;
  getName(): string;
  getPhoto(): string;
  isAuthorized(): boolean;
  getData(keys?: string[]): Promise<Record<string, unknown>>;
  setData(data: Record<string, unknown>): Promise<void>;
  getStats(keys?: string[]): Promise<Record<string, number>>;
  setStats(
    values: Record<string, number>,
    mutationId?: string
  ): Promise<Record<string, number>>;
  incrementStats(
    values: Record<string, number>,
    mutationId?: string
  ): Promise<Record<string, number>>;
}
export interface BoardDescription {
  name: string;
  title: string;
  sortOrder: 'asc' | 'desc';
  scoreFormat: 'number' | 'time';
  /** ISO times of an event board. Outside them scores fail with BOARD_CLOSED. */
  startsAt?: string;
  endsAt?: string;
}
export interface BoardEntry {
  score: number;
  rank: number;
  extraData: string;
  player: { uniqueID: string; publicName: string; avatar?: string };
}
export interface BoardEntries {
  description: BoardDescription;
  entries: BoardEntry[];
  /** Everyone on the board, also those not in `entries`. */
  total?: number;
  userRank: number | null;
}
export interface OrionSDK {
  stats: {
    get(keys?: string[]): Promise<Record<string, number>>;
    set(values: Record<string, number>, mutationId?: string): Promise<Record<string, number>>;
    increment(values: Record<string, number>, mutationId?: string): Promise<Record<string, number>>;
  };
  data: {
    ready(): Promise<void>;
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
    removeItem(key: string): void;
    clear(): void;
    flush(): Promise<void>;
  };
  ads: {
    showInterstitial(options: {
      placement: string;
      breakType?: 'start' | 'pause' | 'next' | 'browse';
    }): Promise<AdResult>;
    showRewarded(options: { placement: string }): Promise<AdResult>;
  };
  purchases: OrionPurchases;
  init(): Promise<OrionContext>;
  ready(): Promise<{ ok: true }>;
  gameplay: { start(): Promise<{ ok: true }>; stop(): Promise<{ ok: true }> };
  player: { get(): Promise<OrionPlayer> };
  players: {
    /** Your own public part, created with a new name on first use. Rejects for guests. */
    getMine(): Promise<PublicPlayer>;
    /** Changes only the given fields. `data` is limited to 16 KB; `newName` draws another name. */
    saveMine(changes: {
      avatar?: string;
      data?: Record<string, unknown> | null;
      newName?: boolean;
    }): Promise<PublicPlayer>;
    /** Up to 10 players of this game by ID. Unknown IDs are left out. Guests can read. */
    get(ids: string[]): Promise<PublicPlayer[]>;
  };
  friends: {
    /** Friends who have played this game, most recent first. */
    list(): Promise<OrionFriend[]>;
    /** Replaces the public data others see when they visit. The same data as `players`. */
    publishState(data: Record<string, unknown> | null): Promise<void>;
    /** Null until the friend has published something. */
    getState(friendId: string): Promise<PublicPlayer | null>;
    /** Pauses the game and opens Orion's picker. The `invited` event follows. */
    openInvite(): Promise<{ opened: true }>;
  };
  gifts: {
    send(input: {
      friendId: string;
      giftId: string;
      requestId?: string;
    }): Promise<SocialItem>;
    /** Grant the gift only after this resolves. Reuse `requestId` when retrying. */
    claim(itemId: string, requestId?: string): Promise<SocialItem>;
  };
  help: {
    request(input: {
      friendId: string;
      helpId: string;
      requestId?: string;
    }): Promise<SocialItem>;
    answer(itemId: string): Promise<SocialItem>;
    /** Takes the help a friend gave you, once. Reuse `requestId` when retrying. */
    collect(itemId: string, requestId?: string): Promise<SocialItem>;
  };
  challenges: {
    create(input: {
      friendId: string;
      challengeId: string;
      score: number;
      requestId?: string;
    }): Promise<SocialItem>;
    submit(itemId: string, score: number): Promise<SocialItem>;
  };
  battles: {
    /**
     * Replaces an earlier unanswered invitation. The friend has `seconds` to
     * answer: 10 to 600, or 600 when left out.
     */
    invite(input: {
      friendId: string;
      seconds?: number;
      requestId?: string;
    }): Promise<SocialItem>;
    /** Accepts without opening the invitation. Then join the room with the same ID. */
    accept(itemId: string): Promise<SocialItem>;
    decline(itemId: string): Promise<SocialItem>;
    /** Takes back your own invitation while it is unanswered. */
    cancel(itemId: string): Promise<SocialItem>;
  };
  social: {
    /** Items of this game that are open, or were answered in the last 7 days. */
    inbox(): Promise<SocialItem[]>;
    /** The battle or invitation this game was opened from, or null. */
    getLaunch(): Promise<SocialItem | null>;
    /** `friends` and `inbox` mean: read the list again. */
    on(name: 'friends' | 'inbox', listener: () => void): () => void;
    /** Pass `itemId` to `room.join()`. It is null when nobody was invited. */
    on(
      name: 'invited',
      listener: (result: { count: number; itemId: string | null }) => void
    ): () => void;
  };
  room: {
    /** Joins the room of a battle or invitation, leaving any earlier room. */
    join(itemId: string): Promise<OrionRoom>;
    /** Null outside a room. Always up to date. */
    current(): OrionRoom | null;
    /** JSON up to 4 KB, 20 times a second. Delivery is not guaranteed. */
    send(data: unknown): void;
    leave(): Promise<void>;
    on(
      name: 'join' | 'leave' | 'away' | 'back',
      listener: (player: RoomPlayer) => void
    ): () => void;
    on(name: 'host', listener: (host: { id: string }) => void): () => void;
    /** `data` comes from another player's device. Validate it. */
    on(
      name: 'message',
      listener: (message: { from: string; data: unknown }) => void
    ): () => void;
    on(
      name: 'closed',
      listener: (end: {
        reason: 'disconnected' | 'replaced' | 'busy' | 'ended' | 'removed';
      }) => void
    ): () => void;
  };
  saves: {
    load(): Promise<OrionSave>;
    save(
      data: Record<string, unknown>,
      revision: number,
      mutationId?: string
    ): Promise<OrionSave>;
  };
  features: {
    LoadingAPI: { ready(): Promise<{ ok: true }> };
    GameplayAPI: OrionSDK['gameplay'];
  };
  onPause(listener: (paused: boolean) => void): () => void;
  on(name: 'game_api_pause' | 'game_api_resume', listener: () => void): void;
  off(name: 'game_api_pause' | 'game_api_resume', listener: () => void): void;
  readonly environment: {
    app: { id: string };
    i18n: { lang: string };
    platform: 'orion';
    mode: 'preview' | 'public';
    payload: string;
  };
  readonly deviceInfo: {
    type: string;
    isDesktop(): boolean;
    isMobile(): boolean;
    isTablet(): boolean;
    isTV(): boolean;
  };
  serverTime(): number;
  syncServerTime(): Promise<number>;
  getFlags(options?: {
    defaultFlags?: Record<string, string>;
  }): Promise<Record<string, string>>;
  auth: { openAuthDialog(): Promise<{ status: 'redirecting' }> };
  getPlayer(): Promise<OrionPlayerAPI>;
  leaderboards: {
    getLeaderboardDescription(name: string): Promise<BoardDescription>;
    setLeaderboardScore(
      name: string,
      score: number,
      extraData?: string
    ): Promise<{ updated: boolean }>;
    getLeaderboardEntries(
      name: string,
      options?: {
        quantityTop?: number;
        quantityAround?: number;
        includeUser?: boolean;
      }
    ): Promise<BoardEntries>;
    getLeaderboardPlayerEntry(name: string): Promise<BoardEntry | null>;
  };
  screen: {
    fullscreen: {
      readonly status: 'on' | 'off';
      STATUS_ON: 'on';
      STATUS_OFF: 'off';
      request(): Promise<void>;
      exit(): Promise<void>;
    };
  };
  adv: {
    showFullscreenAdv(options?: {
      callbacks?: {
        onError?: (error: OrionError) => void;
        onOpen?: () => void;
        onClose?: () => void;
        onRewarded?: () => void;
      };
    }): Promise<AdResult>;
    showRewardedVideo(options?: {
      callbacks?: {
        onError?: (error: OrionError) => void;
        onOpen?: () => void;
        onClose?: () => void;
        onRewarded?: () => void;
      };
    }): Promise<AdResult>;
  };
  getPayments(): Promise<OrionPurchases>;
  feedback: {
    canReview(): Promise<{ value: false; reason: 'UNSUPPORTED' }>;
    requestReview(): Promise<never>;
  };
  shortcut: {
    canShowPrompt(): Promise<{ canShow: false }>;
    showPrompt(): Promise<never>;
  };
  isAvailableMethod(method: string): Promise<boolean>;
  destroy(): void;
}
export function createOrionSDK(options?: {
  parentOrigin?: string;
  timeout?: number;
  adProvider?: AdProvider;
}): OrionSDK;
export interface AdResult {
  shown: boolean;
  rewardEarned: boolean;
  status: string;
}
export interface AdProvider {
  show(
    type: 'interstitial' | 'rewarded',
    options: { placement: string; breakType?: string },
    pause: (paused: boolean) => void
  ): Promise<AdResult>;
  destroy?(): void;
}
export interface PurchaseProduct {
  id: string;
  title: string;
  kind: 'consumable' | 'permanent';
  quantity: number;
  amount: number;
  currency: string;
}
export interface PurchaseOrder {
  id: string;
  productId: string;
  status: 'pending' | 'fulfilled' | 'canceled' | 'failed' | 'reversed';
  sandbox: true;
}
export interface InventoryItem {
  productId: string;
  quantity: number;
  kind: 'consumable' | 'permanent';
}
export interface OrionPurchases {
  getCatalog(): Promise<PurchaseProduct[]>;
  purchase(input: {
    productId: string;
    requestId: string;
  }): Promise<PurchaseOrder>;
  getOrder(orderId: string): Promise<PurchaseOrder>;
  getInventory(): Promise<InventoryItem[]>;
  consume(input: {
    productId: string;
    quantity: number;
    requestId: string;
  }): Promise<{ quantity: number }>;
  restore(): Promise<InventoryItem[]>;
}
