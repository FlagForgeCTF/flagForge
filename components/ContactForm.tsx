"use client";
import React from "react";

// There is no mail endpoint, so the form hands the message to the visitor's email app.
// A plain action="mailto:" would be blocked by the site's form-action policy.
const openMail = (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  const subject = encodeURIComponent(`Message from ${data.get("name")}`);
  const body = encodeURIComponent(`${data.get("message")}\n\n${data.get("name")}\n${data.get("email")}`);
  window.location.href = `mailto:info@flagforgectf.com?subject=${subject}&body=${body}`;
};

export default function ContactForm() {
  return (
    <form onSubmit={openMail} className="panel space-y-5 p-6 sm:p-8">
      <h2 className="text-2xl font-bold">Write a message</h2>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="text-sm font-semibold">
            Name
          </label>
          <input type="text" id="name" name="name" autoComplete="name" required className="field mt-1.5" />
        </div>
        <div>
          <label htmlFor="email" className="text-sm font-semibold">
            Email
          </label>
          <input type="email" id="email" name="email" autoComplete="email" required className="field mt-1.5" />
        </div>
      </div>
      <div>
        <label htmlFor="message" className="text-sm font-semibold">
          Message
        </label>
        <textarea id="message" name="message" rows={6} required className="field mt-1.5 py-2.5" />
      </div>
      <div>
        <button type="submit" className="btn-primary">
          Open in your email app
        </button>
        <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">
          This fills in an email for you to send. Nothing is sent from this page.
        </p>
      </div>
    </form>
  );
}
