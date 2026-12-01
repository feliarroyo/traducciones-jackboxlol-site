// Vocabulary shared by the download registry and the filters on the Descargas page

export type Platform = "win-linux" | "mac" | "switch";
/** "nintendo" is never picked by the user: it's implied by the Switch platform */
export type Store = "default" | "epic" | "microsoft" | "nintendo";
export type Lang = "latam" | "spain";

export interface DownloadFilters {
    platform: Platform;
    store: Exclude<Store, "nintendo">;
    /** "spain" means "prefer the Spain patch when the game has one" */
    lang: Lang;
}

interface FilterableTarget {
    platforms: Platform[];
    stores: Store[];
    lang: Lang;
}

/**
 * Picks the patch of a game that matches the user's filters, or undefined if there's none.
 * On Switch the store is always the eShop; when the Spain variant is requested but missing,
 * the LatAm one is used instead.
 */
export function selectTarget<T extends FilterableTarget>(targets: T[], filters: DownloadFilters): T | undefined {
    const store: Store = filters.platform === "switch" ? "nintendo" : filters.store;
    const available = targets.filter((t) => t.platforms.includes(filters.platform) && t.stores.includes(store));

    return (filters.lang === "spain" && available.find((t) => t.lang === "spain"))
        || available.find((t) => t.lang === "latam");
}
