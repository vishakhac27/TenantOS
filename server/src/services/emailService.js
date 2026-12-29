export async function sendEmail({ to, subject, text }) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Email sending is not configured'); // never print invitation links in production logs
  }

  // SMTP is not set up yet: print the email in the terminal. Replace this with nodemailer later.
  console.log('\n----- EMAIL (not sent, SMTP not configured) -----');
  console.log(`To: ${to}\nSubject: ${subject}\n\n${text}`);
  console.log('--------------------------------------------------\n');
}