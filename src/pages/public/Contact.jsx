import { MapPin, Phone, Mail } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

export default function Contact() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="max-w-3xl mx-auto text-center mb-12">
        <h1 className="text-4xl font-bold text-surface-900 mb-4">Contact Us</h1>
        <p className="text-surface-500">Have questions? We'd love to hear from you.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-12 max-w-5xl mx-auto">
        <div className="space-y-8">
          <div className="flex gap-4">
            <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5 text-primary-600" />
            </div>
            <div><h3 className="font-semibold text-surface-900 mb-1">Address</h3><p className="text-surface-500">Accra, Greater Accra, Ghana</p></div>
          </div>
          <div className="flex gap-4">
            <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center shrink-0">
              <Phone className="w-5 h-5 text-primary-600" />
            </div>
            <div><h3 className="font-semibold text-surface-900 mb-1">Phone</h3><p className="text-surface-500">+233 30 000 0000</p></div>
          </div>
          <div className="flex gap-4">
            <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5 text-primary-600" />
            </div>
            <div><h3 className="font-semibold text-surface-900 mb-1">Email</h3><p className="text-surface-500">info@buildproconnect.com</p></div>
          </div>
        </div>

        <form className="card p-6 space-y-4" onSubmit={(e) => e.preventDefault()}>
          <Input label="Name" placeholder="Your name" />
          <Input label="Email" type="email" placeholder="you@example.com" />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-surface-700">Message</label>
            <textarea className="input-field min-h-[120px]" placeholder="Your message..." />
          </div>
          <Button className="w-full">Send Message</Button>
        </form>
      </div>
    </div>
  );
}
