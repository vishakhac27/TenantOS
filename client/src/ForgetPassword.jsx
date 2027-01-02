import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, MailCheck } from 'lucide-react';

export default function ForgotPassword() {
  const [form, setForm] = useState({ workspace: '', email: '' });
  const [sent, setSent] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    // TODO: call the forgot-password API with `form` before showing the confirmation.
    setSent(true);
  };

 