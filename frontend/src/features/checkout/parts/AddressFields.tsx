import type { Address } from "@/lib/demo/orders";

export function AddressFields({ address, name }: { address?: Address; name?: string }) {
  return <div className="fields-grid">
    <label>Full name<input name="fullName" autoComplete="name" required maxLength={80} defaultValue={address?.name ?? name} /></label>
    <label>Phone<input name="phone" type="tel" autoComplete="tel" required minLength={10} maxLength={16} pattern="(?:\+91[ ]?)?[0-9]{10}" defaultValue={address?.phone} /></label>
    <label className="wide-field">Street address<input name="line" autoComplete="street-address" required maxLength={160} defaultValue={address?.line} /></label>
    <label>City<input name="city" autoComplete="address-level2" required maxLength={60} defaultValue={address?.city} /></label>
    <label>State<input name="state" autoComplete="address-level1" required maxLength={60} defaultValue={address?.state} /></label>
    <label>PIN code<input name="pin" inputMode="numeric" autoComplete="postal-code" required pattern="[0-9]{6}" maxLength={6} defaultValue={address?.pin} /></label>
    <label>Country<input value="India" readOnly autoComplete="country-name" /></label>
  </div>;
}

export function addressFromForm(form: FormData, id = crypto.randomUUID()): Address {
  const value = (key: string) => String(form.get(key) ?? "").trim();
  return { id, name: value("fullName"), phone: value("phone"), line: value("line"), city: value("city"), state: value("state"), pin: value("pin") };
}

export function addressValid(address: Address) {
  return Boolean(address.name && address.line && address.city && address.state && /^\d{6}$/.test(address.pin) && /^(?:\+91 ?)?\d{10}$/.test(address.phone));
}
