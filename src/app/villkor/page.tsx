import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Användarvillkor",
};

export default function TermsPage() {
  return (
    <div className="px-4 sm:px-6 py-8 max-w-2xl mx-auto space-y-6">
      <div className="border-b border-[#1F1F24] pb-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Tillbaka till flödet</span>
        </Link>
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
          JURIDIK · WIRED.IN
        </p>
        <h1 className="font-display mt-1 text-4xl font-black tracking-[-0.02em] uppercase text-white">
          Användarvillkor
        </h1>
        <p className="mt-1 text-xs text-zinc-500">Senast uppdaterad: December 2026</p>
      </div>

      <div className="divide-y divide-[#1F1F24] text-sm leading-relaxed text-zinc-300">
        <section className="py-5 space-y-2">
          <h2 className="font-display text-lg font-extrabold uppercase text-white">
            1. Om plattformen
          </h2>
          <p>
            wired.in är ett svenskt nätverk där entreprenörer, utvecklare,
            e-handlare och investerare delar projekt, milstolpar och tankar.
            Genom att skapa ett konto eller använda tjänsten godkänner du dessa
            villkor.
          </p>
        </section>

        <section className="py-5 space-y-2">
          <h2 className="font-display text-lg font-extrabold uppercase text-white">
            2. Innehåll och ansvar
          </h2>
          <p>
            Du äger alltid innehållet och de projektprofiler du publicerar på
            wired.in. Du ansvarar själv för att uppgifter om omsättning,
            användartal och länkar du publicerar är korrekta och inte gör
            intrång i annans rättighet, utgör spam eller vilseledande
            finansiell rådgivning.
          </p>
        </section>

        <section className="py-5 space-y-2">
          <h2 className="font-display text-lg font-extrabold uppercase text-white">
            3. Kontosäkerhet & moderering
          </h2>
          <p>
            Vi förbehåller oss rätten att ta bort innehåll eller stänga av konton
            som bryter mot svensk lag, sprider skadlig kod eller trakasserar
            andra medlemmar.
          </p>
        </section>

        <section className="py-5 space-y-2">
          <h2 className="font-display text-lg font-extrabold uppercase text-white">
            4. Ändringar & kontakt
          </h2>
          <p>
            Villkoren kan uppdateras inför nya funktioner eller lanseringen av
            wired.in för iOS. Vid frågor, kontakta oss via plattformens
            direktmeddelanden eller skicka en förfrågan via sidan.
          </p>
        </section>
      </div>
    </div>
  );
}
