import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Integritetspolicy",
};

export default function PrivacyPage() {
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
          GDPR · WIRED.IN
        </p>
        <h1 className="font-display mt-1 text-4xl font-black tracking-[-0.02em] uppercase text-white">
          Integritetspolicy
        </h1>
        <p className="mt-1 text-xs text-zinc-500">Senast uppdaterad: December 2026</p>
      </div>

      <div className="divide-y divide-[#1F1F24] text-sm leading-relaxed text-zinc-300">
        <section className="py-5 space-y-2">
          <h2 className="font-display text-lg font-extrabold uppercase text-white">
            1. Vilka uppgifter vi samlar in
          </h2>
          <p>
            När du skapar konto samlar vi in din e-postadress (eller
            identifierare från Google/Apple-inloggning) samt de profiluppgifter
            du själv fyller i: namn, användarnamn, roll, stad, bio, profilbild
            och de projekt eller meddelanden du skapar.
          </p>
        </section>

        <section className="py-5 space-y-2">
          <h2 className="font-display text-lg font-extrabold uppercase text-white">
            2. Syfte och rättslig grund (GDPR)
          </h2>
          <p>
            Uppgifterna behandlas för att tillhandahålla ditt konto, visa din
            profil och dina projekt för nätverket samt leverera
            direktmeddelanden och förfrågningar om proffshjälp. Vi säljer aldrig
            personuppgifter vidare till tredje part.
          </p>
        </section>

        <section className="py-5 space-y-2">
          <h2 className="font-display text-lg font-extrabold uppercase text-white">
            3. Lagring & säkerhet
          </h2>
          <p>
            Autentisering, databas och uppladdade bilder lagras krypterat via
            Supabase med Row-Level Security (RLS) så att privata meddelanden
            och notiser endast är åtkomliga för behöriga parter.
          </p>
        </section>

        <section className="py-5 space-y-2">
          <h2 className="font-display text-lg font-extrabold uppercase text-white">
            4. Dina rättigheter
          </h2>
          <p>
            Du har enligt GDPR rätt att begära utdrag, rättelse eller full
            radering av ditt konto och all tillhörande data. Radering kan göras
            direkt via profilinställningar eller genom kontakt med oss.
          </p>
        </section>
      </div>
    </div>
  );
}
