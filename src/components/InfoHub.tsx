import { SiteLink as Link } from './SiteLink';
import { CatalogueFooterLinks } from './CatalogueFooterLinks';

interface InfoHubProps {
    setIsLegalModalOpen: (open: boolean) => void;
}

export function InfoHub({ setIsLegalModalOpen }: InfoHubProps) {
    return (
        <div id="main-content" className="about-page min-h-screen bg-black text-white selection:bg-white/20">


            <div className="pt-28 md:pt-24 p-6 max-w-5xl mx-auto min-h-screen animate-fade-in relative pb-32">

                {/* Content */}
                <div className="mt-0 divide-y divide-white/20">

                    <section className="pt-0 pb-10 md:py-14 space-y-4">
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#c7c7c7]">About</p>
                        <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-white leading-none">CATALOGUE</h1>
                        <p className="text-[#d1d1d1] text-base leading-7 max-w-2xl">
                            An independent publication and directory for digital art. Read the stories, meet the artists, and explore the work through their own websites.
                        </p>
                        <p className="text-[#d1d1d1] text-base leading-7 max-w-2xl">
                            A still from a moving artwork can travel long after the link to its maker gets lost. CATALOGUE helps you find your way back to the artist’s site, where you can watch the work play, explore the rest of the series, and see what the artist chose to put beside it.
                        </p>
                    </section>

                    <section className="py-10 md:py-12 space-y-3">
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#c7c7c7]">For Collectors</p>
                        <p className="text-[#d1d1d1] text-base leading-7 max-w-2xl">
                            Follow a story into an artist’s practice. Find new work, return to familiar voices, and build your own understanding of digital art.
                        </p>
                    </section>

                    <section className="py-10 md:py-12 space-y-3">
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#c7c7c7]">For Artists</p>
                        <p className="text-[#d1d1d1] text-base leading-7 max-w-2xl">
                            Your website is your space. CATALOGUE helps readers and collectors find it, with your work presented on your terms.
                        </p>
                    </section>

                    <section className="py-10 md:py-12 space-y-3">
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#c7c7c7]">For Galleries</p>
                        <p className="text-[#d1d1d1] text-base leading-7 max-w-2xl">
                            Share the artists and ideas behind your programme. Our directory brings independent galleries and curated spaces into the same conversation as the practices they support.
                        </p>
                    </section>

                    <section className="py-10 md:py-14 space-y-6">
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#c7c7c7]">Apply</p>
                        <p className="text-[#d1d1d1] text-base leading-7">
                            Submit your artist or gallery profile for review.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3">
                            <Link
                                to="/submit"
                                className="solid-link" data-relief="action"
                            >
                                Apply to Catalogue
                            </Link>
                        </div>
                    </section>
                </div>

                {/* Footer Overhaul */}
                <CatalogueFooterLinks
                    onOpenPolicy={() => setIsLegalModalOpen(true)}
                    variant="info"
                    containerClassName="mt-10 flex flex-col items-end gap-1"
                />
            </div>
        </div>
    );
}
