import { ContactForm } from "@/components/ContactForm";
import { store } from "@/lib/catalog";

export const metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-serif text-4xl text-forest">Contact</h1>
      <p className="mt-3 text-muted">
        Questions about an order or a product? Send a note. {store.owner} reads messages for {store.name} from{" "}
        {store.location}.
      </p>
      <ContactForm />
    </div>
  );
}
