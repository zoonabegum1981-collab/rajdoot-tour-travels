export const PHONE_DISPLAY = "+91 70068 38176";
export const PHONE_TEL = "+917006838176";
export const WHATSAPP_NUMBER = "917006838176";

export const waLink = (message) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

export const openWhatsApp = (message) => {
  window.open(waLink(message), "_blank", "noopener,noreferrer");
};

export const generalMessage =
  "Namaste Rajdoot Tour & Travels! I found your website and would like to plan a trip. Please share the details.";

export const packageMessage = (pkg) =>
  [
    "Namaste Rajdoot Tour & Travels! I want to book this tour package:",
    "",
    `*Package:* ${pkg.title}`,
    `*Duration:* ${pkg.duration}`,
    `*Price:* Rs ${Number(pkg.price_inr).toLocaleString("en-IN")} ${pkg.price_note}`,
    "",
    "Please share availability and next steps. Thank you!",
  ].join("\n");

export const vehicleMessage = (vehicle, distance, days, estimate) =>
  [
    "Namaste Rajdoot Tour & Travels! I want to book a cab:",
    "",
    `*Vehicle:* ${vehicle.category} (${vehicle.models})`,
    `*Approx Distance:* ${distance} km`,
    `*Trip Days:* ${days}`,
    `*Website Estimate:* Rs ${Number(estimate).toLocaleString("en-IN")}`,
    "",
    "Please confirm the final fare. Thank you!",
  ].join("\n");

export const buildEnquiryMessage = (d) =>
  [
    "Namaste Rajdoot Tour & Travels! New trip enquiry:",
    "",
    `*Name:* ${d.fullName}`,
    `*Phone:* ${d.phone}`,
    `*Service:* ${d.serviceType}`,
    `*Destination / Route:* ${d.destination}`,
    d.travelDate ? `*Tentative Travel Date:* ${d.travelDate}` : null,
    `*Passengers:* ${d.passengers}`,
    d.notes ? `*Special Requirements:* ${d.notes}` : null,
    "",
    "Please contact me with the best quote. Thank you!",
  ]
    .filter((line) => line !== null)
    .join("\n");
