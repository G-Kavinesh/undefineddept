// Where people can find us. The /links page (link in bio) and the header read from
// here, so a handle only needs changing in one place.
//
// Leave a value empty until the account exists: the links page and the header
// leave it out, so nothing ever points at the wrong account.

export const SOCIALS = {
  // Handle without the @, e.g. "undefineddept"
  instagram: "undefineddept_",
  // Handle without the @
  tiktok: "undefined.dept",
  // International number, digits only, e.g. "94771234567"
  whatsapp: "",
};

export const CONTACT_EMAIL = "hello@undefineddept.com";

export const WEBSITE_URL = "https://undefineddept.com";
export const WEBSITE_LABEL = "undefineddept.com";

export const instagramUrl = (handle = SOCIALS.instagram) =>
  handle ? `https://www.instagram.com/${handle}/` : "";

export const tiktokUrl = (handle = SOCIALS.tiktok) =>
  handle ? `https://www.tiktok.com/@${handle}` : "";

export const whatsappUrl = (number = SOCIALS.whatsapp) =>
  number ? `https://wa.me/${number}` : "";
