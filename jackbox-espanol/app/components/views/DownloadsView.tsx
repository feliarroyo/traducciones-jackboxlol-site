"use client";

import { useState } from "react";
import Image from "next/image";
import { DOWNLOADS_REGISTRY, ENG_DOWNLOADS_REGISTRY, EXTRA_DOWNLOADS_REGISTRY } from "../../data/downloadRegistry";
import GameDownloadButton from "../GameDownloadButton";
import JackboxUtilityCard from "../JackboxUtilityCard";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import InstallationInstructions from "../InstallationInstructions";
import SegmentedControl, { type SegmentedOption } from "../ui/SegmentedControl";
import type { PatchInfo } from "../../lib/getBuildVersion";

// FILTER OPTIONS (values match the `platforms` / `stores` / `lang` fields of the download registry)
type Platform = "win-linux" | "mac" | "switch";
type Store = "default" | "epic" | "microsoft";
type Lang = "latam" | "spain";

const PLATFORM_OPTIONS: SegmentedOption<Platform>[] = [
    { value: "win-linux", label: "Win/Linux" },
    { value: "mac", label: "Mac" },
    { value: "switch", label: "Switch" },
];
const STORE_OPTIONS: SegmentedOption<Store>[] = [
    { value: "default", label: "Steam" },
    { value: "epic", label: "Epic" },
    { value: "microsoft", label: "MS Store" },
];
const SWITCH_STORE_OPTIONS: SegmentedOption<"nintendo">[] = [
    { value: "nintendo", label: "Nintendo eShop" },
];
const LANG_OPTIONS: SegmentedOption<Lang>[] = [
    { value: "latam", label: "No" },
    { value: "spain", label: "Sí" },
];

export default function DownloadsPage({ patchInfo }: { patchInfo: Record<string, PatchInfo> }) {
    // TOGGLE FILTER STATES
    const [platformFilter, setPlatformFilter] = useState<Platform>("win-linux");
    const [storeFilter, setStoreFilter] = useState<Store>("default");
    const [langFilter, setLangFilter] = useState<Lang>("latam");


    return (
        <div className="space-y-8 py-6">
            <div className="space-y-2">
                <h1 className="text-4xl text-center font-black text-amber-400 tracking-tight">
                    Descargas
                </h1>
                <p className="text-sm text-center text-slate-400">
                    Encuentra enlaces de descarga para el parcheador, descargas individuales para cada parche, y más.
                </p>
            </div>
            {/* JACKBOX UTILITY CARD */}
            <section className="bg-slate-950/40 border border-slate-800/80 rounded-3xl p-8 md:p-12 shadow-xl">
                <JackboxUtilityCard footerText="Recomendamos el uso de Jackbox Utility para la instalación de las traducciones, pero se ofrecen parches de instalación manual debajo como alternativa (necesarios para Nintendo Switch)." />
            </section>
            {/* HEADER CODES */}
            <section>
                <div className="space-y-2 mb-4">
                    <h2 className="text-3xl text-center font-black text-amber-400">Descarga manual</h2>
                    <p className="text-sm text-center text-slate-400">Filtra según tu plataforma, tienda de compra y localización preferida.</p>
                </div>

                {/* DYNAMIC INSTRUCTION ACCORDION AREA */}
                <InstallationInstructions platformFilter={platformFilter} storeFilter={storeFilter} />

                {/* THREE INTERACTIVE TOGGLE BARS */}
                <LayoutGroup>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-950/40 p-4 rounded-2xl border border-slate-800/80 text-xs font-bold">
                        <SegmentedControl label="Plataforma" options={PLATFORM_OPTIONS} value={platformFilter} onChange={setPlatformFilter} />
                        {/* On Switch the store is always the eShop: shown fixed and disabled */}
                        {platformFilter === "switch" ? (
                            <SegmentedControl label="Versión" options={SWITCH_STORE_OPTIONS} value="nintendo" disabled />
                        ) : (
                            <SegmentedControl label="Versión" options={STORE_OPTIONS} value={storeFilter} onChange={setStoreFilter} />
                        )}
                        <SegmentedControl label="¿Usar parche de España si hubiera uno?" options={LANG_OPTIONS} value={langFilter} onChange={setLangFilter} />
                    </div>
                </LayoutGroup>

                {/* DATA GRID DRAWER ELEMENT */}
                <motion.div layout className="flex flex-row flex-wrap gap-4 justify-center items-start mt-4">
                    {(storeFilter === "microsoft" && platformFilter === "mac") && (
                        <motion.p
                            layout="position"
                            key="mac-ms-store-error"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.25, ease: "easeInOut" }}
                            style={{ willChange: "opacity, transform" }}
                            className="w-full py-8 text-center text-slate-300 flex justify-center items-center gap-2"
                        >
                            Microsoft Store no está disponible en Mac <Image src="/images/crazy.webp" alt="Burbujas de Bajo Trabajo con cara chistosa" width={32} height={32} className="inline align-middle h-8 w-8" />
                        </motion.p>
                    )}

                    {/* initial={false}: items in the server HTML are visible right away; only filter changes animate */}
                    <AnimatePresence mode="popLayout" initial={false}>
                        {DOWNLOADS_REGISTRY.flatMap((game) => {
                            // Determine the active storefront parameter to match against
                            const targetStoreToMatch = platformFilter === "switch" ? "nintendo" : storeFilter;

                            // Filter targets based on the user's active selections
                            const environmentMatches = game.targets.filter((t) =>
                                t.platforms.includes(platformFilter) && t.stores.includes(targetStoreToMatch)
                            );

                            // See if has spain patches for this game, and if so, use them. Otherwise, fallback to LatAm.
                            let matchingTargets = [];
                            if (langFilter === "spain") {
                                const spainTargets = environmentMatches.filter(t => t.lang === "spain");
                                if (spainTargets.length > 0) {
                                    matchingTargets = spainTargets;
                                } else {
                                    // if no Spain files exist, display Latam version instead
                                    matchingTargets = environmentMatches.filter(t => t.lang === "latam");
                                }
                            } else {
                                // Display Latam version
                                matchingTargets = environmentMatches.filter(t => t.lang === "latam");
                            }

                            // Return wrapped motion elements to create the flat array
                            return matchingTargets.map((target) => {
                                // Key based on the gameID only
                                const uniqueKey = game.id;

                                return (
                                    <motion.div
                                        layout="position"
                                        key={uniqueKey}

                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.9 }}

                                        transition={{
                                            duration: 0.25,
                                            ease: "easeInOut"
                                        }}

                                        style={{ willChange: "opacity, transform" }}
                                    >
                                        <GameDownloadButton
                                            href={target.link || ""}
                                            imageSrc={game.imageSrc || "/images/covers/default-pack.webp"}
                                            altText={`Descargar parche para ${game.title}`}
                                            isAdaptation={target.lang === "latam" && game.hasAdaptation}
                                            isSpain={target.lang === "spain"}
                                            noteTitle={game.title}
                                            notes={target.notes}
                                            patchInfo={target.link ? patchInfo[target.link] : undefined}
                                        />
                                    </motion.div>
                                );
                            });
                        })}
                    </AnimatePresence>
                </motion.div>
            </section >
            {/* OTHER DOWNLOADS */}
            < section className="mt-8" >
                <div className="space-y-2">
                    <h2 className="text-center text-3xl font-black text-amber-400">Descargas adicionales</h2>
                    <p className="text-center text-sm text-slate-400">El contenido de estas descargas debe instalarse <b>luego de instalar o actualizar los parches de traducción correspondientes</b>.
                    </p>
                </div>
            </section >
            <section className="mt-8">
                <div className="space-y-2">
                    <h3 className="text-center text-2xl font-black text-amber-400">Voces en inglés</h3>
                    <p className="text-center text-sm text-slate-400">Estos archivos restauran el contenido relacionado a doblajes no oficiales en parches previamente instalados, tanto en voces y canciones como textualmente.</p>
                </div>
                <div className="flex flex-row flex-wrap gap-4 justify-center items-start mt-4">
                    {ENG_DOWNLOADS_REGISTRY.map((game) => {
                        const games = game.targets;

                        return games.map((target, idx) => (
                            <GameDownloadButton
                                key={`${game.id}-${idx}`}
                                href={target.link}
                                imageSrc={game.imageSrc || "/images/covers/default-pack.webp"}
                                altText={`Descargar parche para ${game.title}`}
                                noteTitle={target.name}
                                notes={target.notes}
                            />
                        ));
                    })}
                </div>
            </section>
            <section className="mt-8 mb-8">
                <div className="space-y-2">
                    <h2 className="text-center text-2xl font-black text-amber-400">Extras</h2>
                    <p className="text-center text-sm text-slate-400">Se listan descargas que involucran contenido extra a lo que son los juegos en sí; o contenido obsoleto, como traducciones de títulos o doblajes retirados.</p>
                </div>
                <div className="flex flex-row flex-wrap gap-4 justify-center items-start mt-4">
                    {EXTRA_DOWNLOADS_REGISTRY.map((game) => {
                        const games = game.targets;

                        return games.map((target, idx) => (
                            <GameDownloadButton
                                key={`${game.id}-${idx}`}
                                href={target.link}
                                imageSrc={game.imageSrc || "/images/covers/default-pack.webp"}
                                altText={`Descargar parche para ${game.title}`}
                                noteTitle={target.name}
                                notes={target.notes}
                            />
                        ));
                    })}
                </div>
            </section>
        </div >
    );
}