"use client";

import { useId, useState, type Dispatch, type SetStateAction } from "react";
import dynamic from "next/dynamic";
import { MapPin } from "lucide-react";
import { AddressAutocompleteInput } from "./AddressAutocompleteInput";
import { PostalCodeLookupInput } from "./PostalCodeLookupInput";
import type { ResolvedLocationData } from "./RealTimeMapLocator";
import { addressLabels, addressTextLimits, type DeliveryAddress } from "@/lib/config/delivery-address";

const MapLocator = dynamic(() => import("./RealTimeMapLocator").then((module) => module.RealTimeMapLocator), {
  ssr: false, loading: () => <p role="status">Loading location options…</p>,
});

type InputFields = "recipient_name" | "phone" | "line2" | "city" | "state_or_province";

const fields = {
  recipient_name: { label: "Recipient name", autoComplete: "shipping name" },
  phone: { label: "Mobile number", autoComplete: "shipping tel", type: "tel" },
  line2: { label: "Apartment, landmark or floor", autoComplete: "shipping address-line2", optional: true },
  city: { label: "City or town", autoComplete: "shipping address-level2" },
  state_or_province: { label: "State or region", autoComplete: "shipping address-level1" },
} satisfies Record<InputFields, { label: string; autoComplete: string; type?: string; optional?: boolean }>;

export function DeliveryAddressFields({
  address, setAddress, addressBook = false, disabled = false,
}: {
  address: DeliveryAddress;
  setAddress: Dispatch<SetStateAction<DeliveryAddress>>;
  addressBook?: boolean;
  disabled?: boolean;
}) {
  const prefix = useId();
  const [showMap, setShowMap] = useState(false);
  const [locationNotice, setLocationNotice] = useState("");
  const country = address.country_code;

  function applyLocation(location: ResolvedLocationData) {
    if (location.country !== country) {
      setLocationNotice("That location is outside the selected delivery country.");
      return;
    }
    setLocationNotice("");
    setAddress((current) => ({
      ...current,
      line1: [location.houseNumber, location.street].filter(Boolean).join(" ") || current.line1,
      city: location.city || current.city,
      state_or_province: location.state || current.state_or_province,
      postal_code: location.postalCode || current.postal_code,
    }));
  }

  function input(key: InputFields) {
    const field: { label: string; autoComplete: string; type?: string; optional?: boolean } = fields[key];
    return (
      <label className="delivery-field" htmlFor={`${prefix}-${key}`}>
        <span>{field.label}{field.optional && <small>Optional</small>}</span>
        <input
          id={`${prefix}-${key}`}
          type={field.type ?? "text"}
          autoComplete={field.autoComplete}
          required={!field.optional}
          maxLength={addressTextLimits[key]}
          value={address[key] || ""}
          onChange={(event) => setAddress((current) => ({ ...current, [key]: event.target.value }))}
        />
      </label>
    );
  }

  return (
    <fieldset disabled={disabled} className="delivery-fields">
      {input("recipient_name")}
      {input("phone")}
      {addressBook && (
        <>
          <label className="delivery-field">
            <span>Address label</span>
            <select value={address.label} onChange={(event) => setAddress((current) => ({ ...current, label: event.target.value }))}>
              {addressLabels.map((label) => <option key={label}>{label}</option>)}
            </select>
          </label>
          <label className="delivery-field">
            <span>Delivery country</span>
            <select value={country} autoComplete="shipping country" onChange={(event) => {
              const value = event.target.value === "GB" ? "GB" : "IN";
              setAddress((current) => ({ ...current, country_code: value, postal_code: "", city: "", state_or_province: "" }));
            }}>
              <option value="IN">India</option>
              {country === "GB" && <option value="GB">United Kingdom</option>}
            </select>
          </label>
        </>
      )}
      <div className="delivery-fields-wide">
        <AddressAutocompleteInput
          id={`${prefix}-street`} label="House number, street and locality"
          value={address.line1} country={country} required disabled={disabled}
          onChange={(line1) => setAddress((current) => ({ ...current, line1 }))}
          onSelectSuggestion={(match) => setAddress((current) => ({
            ...current,
            line1: [match.housenumber, match.street].filter(Boolean).join(" ") || match.locality || current.line1,
            city: match.city || current.city,
            state_or_province: match.state || current.state_or_province,
            postal_code: match.postalCode || current.postal_code,
          }))}
        />
      </div>
      {input("line2")}
      <PostalCodeLookupInput
        id={`${prefix}-postal`} country={country} value={address.postal_code} disabled={disabled}
        onChange={(postal_code) => setAddress((current) => ({ ...current, postal_code }))}
        onResolved={({ city, state }) => setAddress((current) => ({
          ...current, city: current.city || city || "", state_or_province: current.state_or_province || state || "",
        }))}
      />
      {input("city")}
      {input("state_or_province")}
      <div className="delivery-fields-wide">
        <button type="button" className="atelier-text-link" aria-expanded={showMap} onClick={() => setShowMap(!showMap)}>
          <MapPin className="size-4" aria-hidden="true" /> {showMap ? "Hide location options" : "Use my location"}
        </button>
        {showMap && (
          <MapLocator country={country} onLocationResolved={applyLocation} />
        )}
        {locationNotice && <p role="status" className="text-sm text-[#711e34]">{locationNotice}</p>}
      </div>
    </fieldset>
  );
}
