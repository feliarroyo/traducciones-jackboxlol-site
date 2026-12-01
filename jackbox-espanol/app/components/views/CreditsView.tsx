"use client";
import { useMemo, useState } from "react";
import { CREDITS_DONORS, CREDITS_REGISTRY_ADMINS, CREDITS_REGISTRY_EXTRAS, CREDITS_REGISTRY_GAMES } from "../../data/creditsRegistry";
import { DUB_CREDITS_REGISTRY } from "../../data/dubCreditsRegistry";
import CreditCardContainer from "../cards/CreditCardContainer";
import CreditCardAdminContainer from "../cards/CreditCardAdminContainer";
import DubGameCardXL from "../cards/DubGameCardXL";
import DubGameCard from "../cards/DubGameCard";
import CreditCardList from "../cards/CreditCardList";
import CreditCardText from "../cards/CreditCardText";
import { AnimatePresence, motion } from "framer-motion";
import SegmentedControl, { type SegmentedOption } from "../ui/SegmentedControl";

type CreditView = "translations" | "dubs";

const VIEW_OPTIONS: SegmentedOption<CreditView>[] = [
    { value: "translations", label: "Traducciones" },
    { value: "dubs", label: "Doblajes" },
];

export default function CreditsPage() {
    const [activeView, setActiveView] = useState<CreditView>("translations");
    const { mainDubs, minorDubs, comingSoonDubs } = useMemo(() => {
        return {
            mainDubs: DUB_CREDITS_REGISTRY.filter((g) => g.category === "mainDub"),
            minorDubs: DUB_CREDITS_REGISTRY.filter((g) => g.category === "minorDub"),
            comingSoonDubs: DUB_CREDITS_REGISTRY.filter(
                (g) => g.category === "comingSoon" || g.category === "comingSoonMinor"
            ),
        };
    }, []);

    return (
        <div className="max-w-6xl mx-auto py-12 px-4 space-y-4">

            {/* PAGE HEADER */}
            <div className="text-center space-y-3">
                <h1 className="text-4xl font-black text-amber-400 tracking-tight">Créditos del proyecto</h1>
                <p className="text-sm text-slate-400 max-w-xl mx-auto">
                    Se listan todos los traductores, editores de audio/video, actores de doblaje y otros colaboradores que han contribuido al proyecto.
                </p>
            </div>

            {/* SEGMENTED TOGGLE SWITCH CONTROLLER */}
            <div className="flex justify-center w-full">
                <SegmentedControl
                    variant="tabs"
                    label="Tipo de créditos"
                    hideLabel
                    options={VIEW_OPTIONS}
                    value={activeView}
                    onChange={setActiveView}
                />
            </div>

            {/* CONDITIONAL REGISTRY ROUTING SECTIONS */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={activeView}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25, ease: "easeInOut" }}
                    className="space-y-16 pt-2"
                >
                    <div className="space-y-20 pt-4">
                        {activeView === "translations" ? (
                            <>
                                {/* 🟦 TRANSLATIONS RENDER TRACKS */}
                                <CreditCardAdminContainer
                                    title="Administradores"
                                    data={CREDITS_REGISTRY_ADMINS}
                                    titleClassName="text-2xl font-extrabold text-slate-200 border-b border-slate-800 pb-2"
                                />
                                <CreditCardContainer
                                    title="Créditos por juego"
                                    data={CREDITS_REGISTRY_GAMES}
                                    titleClassName="text-2xl font-extrabold text-slate-200 border-b border-slate-800 pb-2"
                                />
                                <section className="space-y-6">
                                    <div>
                                        <h2 className="text-2xl font-extrabold text-slate-200 border-b border-slate-800 pb-2">
                                            Aportes adicionales
                                        </h2>

                                    </div>
                                    <div className="flex flex-col sm:flex-row gap-6 justify-center items-center w-full mx-auto">
                                        <CreditCardText extras={CREDITS_REGISTRY_EXTRAS} />
                                        <CreditCardList
                                            title="Donaciones para mantener el dominio"
                                            users={CREDITS_DONORS}
                                        />
                                    </div>
                                </section>
                            </>
                        ) : (
                            <>
                                {/* 🎮 NEW GAME-CENTRIC GRID FOR MAIN DUBS */}
                                <section className="space-y-6">
                                    <h2 className="text-2xl font-extrabold text-slate-200 border-b border-slate-800 pb-2">
                                        Doblajes completos
                                    </h2>
                                    <div className="flex flex-row flex-wrap gap-6 justify-center items-center w-full mx-auto">
                                        {mainDubs.map((game) => (<DubGameCardXL key={game.id} game={game} />))}
                                    </div>
                                </section>

                                {/* 🎮 NEW GAME-CENTRIC CLOUD FOR MINOR DUBS */}
                                <section className="space-y-6">
                                    <h2 className="text-xl font-bold text-slate-400 border-b border-slate-800 pb-2">
                                        Doblajes parciales
                                    </h2>
                                    <div className="flex flex-row flex-wrap gap-4 justify-center items-start w-full mx-auto">
                                        {minorDubs.map((game) => (<DubGameCard key={game.id} game={game} />))}
                                    </div>
                                </section>
                                <section className="space-y-6">
                                    <h2 className="text-2xl font-extrabold text-slate-200 border-b border-slate-800 pb-2">
                                        Próximamente
                                    </h2>
                                    <div className="flex flex-row flex-wrap gap-6 justify-center items-center w-full mx-auto">
                                        {comingSoonDubs.map((game) => (
                                            game.category === "comingSoonMinor" ? (
                                                <DubGameCard key={game.id} game={game} />
                                            ) : (
                                                <DubGameCardXL key={game.id} game={game} />
                                            )
                                        ))}
                                    </div>
                                </section>
                            </>
                        )
                        }

                    </div>
                </motion.div>
            </AnimatePresence>
        </div>
    );
}