"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface ContactFormProps {
  contactEmail: string;
}

const TOPICS = [
  "General question",
  "Update a listing",
  "Remove a listing",
  "Report inaccurate information",
  "Partnership or advertising",
];

/** Contact form that opens a prepared email to the site inbox */
export function ContactForm({ contactEmail }: ContactFormProps) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    topic: TOPICS[0],
    message: "",
  });
  const [status, setStatus] = useState<string | null>(null);

  function update(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);

    const name = form.name.trim();
    const email = form.email.trim();
    const message = form.message.trim();

    if (!name || !email || !message) {
      setStatus("Please complete your name, email, and message.");
      return;
    }

    const subject = `Texas Attorney Finder: ${form.topic}`;
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Topic: ${form.topic}`,
      "",
      message,
    ].join("\n");

    window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setStatus("Your email app should open with the message ready to send.");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border bg-white p-6 shadow-sm">
      <div>
        <h2 className="font-heading text-2xl font-bold text-navy">
          Send Us a Message
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Share the details below and we&apos;ll route your request to the right
          place.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contact-name">Name</Label>
          <Input
            id="contact-name"
            name="name"
            autoComplete="name"
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            placeholder="Your name"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-email">Email</Label>
          <Input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
            placeholder="you@example.com"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-topic">What can we help with?</Label>
        <select
          id="contact-topic"
          name="topic"
          value={form.topic}
          onChange={(event) => update("topic", event.target.value)}
          className="h-10 w-full rounded-lg border border-border bg-white px-3 text-sm text-navy outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {TOPICS.map((topic) => (
            <option key={topic} value={topic}>
              {topic}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-message">Message</Label>
        <Textarea
          id="contact-message"
          name="message"
          rows={7}
          value={form.message}
          onChange={(event) => update("message", event.target.value)}
          placeholder="Tell us which listing, city, or practice area your request is about."
          required
        />
      </div>

      {status && <p className="text-sm text-muted-foreground">{status}</p>}

      <Button
        type="submit"
        size="lg"
        className="h-11 bg-navy px-6 text-white hover:bg-navy-light"
      >
        Send Message
        <Send className="size-4" />
      </Button>
    </form>
  );
}
