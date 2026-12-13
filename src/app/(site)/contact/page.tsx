import type { Metadata } from "next";
import { pageOpenGraph } from "@/lib/site";
import { Mail } from "lucide-react";
import { profile } from "@/data/portfolio";
import { PageFrame } from "@/components/layout/PageFrame";
import { SectionBand } from "@/components/layout/SectionBand";
import { ContactForm } from "@/components/interactive/ContactForm";
import { CopyEmail } from "@/components/interactive/CopyEmail";
import { IndiaClock } from "@/components/interactive/IndiaClock";
import { SocialPills } from "@/components/interactive/SocialPills";
import { JsonLd } from "@/components/layout/JsonLd";
import { breadcrumbSchema } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Rohit Singh Pokhariya, a full stack developer in Noida, India. Email him directly or send a message about a web app or SaaS project.",
  alternates: { canonical: "/contact" },
  openGraph: pageOpenGraph("/contact", "Contact | Rohit Singh Pokhariya"),
};

export default function ContactPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }])} />
      <SectionBand title="Contact" level={1} aside={<IndiaClock location={profile.location} />} />
      <PageFrame>
        <div className="p-6 md:p-8">
          <h2 className="mb-5 font-serif text-2xl font-normal text-fg">Direct Inbox</h2>
          <div className="flex flex-col gap-5">
            <div className="flex w-fit max-w-full flex-wrap items-center gap-3 rounded-md border border-line bg-chip p-2">
              <span className="grid size-9 shrink-0 place-items-center border border-line bg-chip text-muted" aria-hidden="true">
                <Mail className="size-4" />
              </span>
              <a href={`mailto:${profile.email}`} className="min-w-0 break-all font-mono text-[12px] text-muted transition-colors hover:text-fg">
                {profile.email}
              </a>
              <CopyEmail email={profile.email} />
            </div>
            <SocialPills />
          </div>
        </div>
        <div className="border border-line p-6 md:p-8">
          <h2 className="mb-6 font-serif text-2xl font-normal text-fg">Send a Message</h2>
          <ContactForm />
        </div>
      </PageFrame>
    </>
  );
}
