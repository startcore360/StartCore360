import emailjs from "@emailjs/browser";

/* EmailJS settings shared by the contact form and the chat. These are public ids. */
const SERVICE_ID = "service_5lvd6tk";
const TEMPLATE_ID = "template_58k01r5";
const PUBLIC_KEY = "0Gpn20Rm8Mm52aeoF";

export const sendEmail = (params) =>
  emailjs.send(SERVICE_ID, TEMPLATE_ID, params, PUBLIC_KEY);
