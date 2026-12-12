"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { image } from "@/lib/demo/catalog";
import { useDemo } from "@/lib/demo/store";
import { ActionLink, PageTitle } from "./ui";

type InfoPage = "story" | "contact" | "faq" | "shipping";
const titles: Record<InfoPage, string> = { story: "Our story", contact: "Contact", faq: "FAQ", shipping: "Shipping & returns" };

export function InfoContent({ kind }: { kind: InfoPage }) {
  const { content } = useDemo();
  const [sent, setSent] = useState(false);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    event.currentTarget.reset();
    setSent(true);
  }

  return <section className="site-width content-section info-page">
    <PageTitle title={titles[kind]} />
    {kind === "story" && <div className="story-grid"><div><p>{content.story}</p><ActionLink href="/collections">Explore the collections</ActionLink></div><div className="story-image"><Image src={image("campaign")} alt="VOICEWEAR models in oversized tees against concrete architecture" fill sizes="(max-width: 700px) 100vw, 55vw" /></div></div>}
    {kind === "faq" && <div className="faq-list">{content.faq.split("\n").filter((line) => line.includes("|")).map((line, index) => {
      const [question, ...answer] = line.split("|");
      return <details key={index}><summary>{question}</summary><p>{answer.join("|")}</p></details>;
    })}<ActionLink href="/contact" outline>Contact us</ActionLink></div>}
    {kind === "shipping" && <div className="prose-column"><p>{content.shipping}</p><ActionLink href="/contact" outline>Contact us</ActionLink></div>}
    {kind === "contact" && <div className="prose-column"><p>{content.contact}</p>
      <form className="form-stack" onSubmit={submit}>
        <label>Name<input name="name" autoComplete="name" required maxLength={80} /></label>
        <label>Email<input name="email" type="email" autoComplete="email" required maxLength={160} /></label>
        <label>Message<textarea name="message" rows={5} required maxLength={1500} /></label>
        <button className="action" type="submit">Submit demo message<ArrowRight aria-hidden size={17} /></button>
        {sent && <p role="status">Demo submission complete. No message was sent.</p>}
      </form>
    </div>}
  </section>;
}
