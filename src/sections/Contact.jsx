import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import emailjs from '@emailjs/browser';
import { AnimatePresence, motion } from 'motion/react';
import Section from '../components/ui/Section.jsx';
import { Reveal } from '../components/motion/Reveal.jsx';
import Button from '../components/ui/Button.jsx';
import { Check, Copy, Download } from '../components/ui/icons.jsx';
import { easeOut as ease } from '../components/motion/ease.js';
import { person } from '../content/site.js';

const EMPTY = { name: '', email: '', message: '' };
const FIELD_ORDER = ['name', 'email', 'message'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validate = (values) => {
    const errors = {};
    if (!values.name.trim()) errors.name = 'Please enter your name.';
    if (!values.email.trim()) errors.email = 'Please enter your email address.';
    else if (!EMAIL_RE.test(values.email.trim())) errors.email = 'Please enter a valid email address, like name@example.com.';
    if (!values.message.trim()) errors.message = 'Please write a short message.';
    return errors;
};

const inputBase =
    'w-full border-0 border-b bg-transparent px-0 py-3 text-lg text-ink-950 placeholder:text-ink-500 ' +
    'transition-colors duration-150 hover:border-ink-950 ' +
    'focus-visible:border-b-2 focus-visible:border-cobalt-600 focus-visible:pb-[11px] focus-visible:ring-0 focus-visible:ring-offset-0';

const Field = ({ id, label, error, children }) => (
    <div>
        <label htmlFor={id} className="label block">
            {label}
        </label>
        <div className="mt-1">{children}</div>
        {error && (
            <p id={`${id}-error`} className="mt-2 text-sm text-err">
                {error}
            </p>
        )}
    </div>
);

Field.propTypes = {
    id: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    error: PropTypes.string,
    children: PropTypes.node,
};

const Spinner = () => (
    <span
        aria-hidden="true"
        className="inline-block h-4 w-4 rounded-full border-2 border-paper-50/30 border-t-paper-50 animate-spin"
    />
);

const CopyEmail = () => {
    const [copied, setCopied] = useState(false);
    const timer = useRef(null);

    useEffect(() => () => clearTimeout(timer.current), []);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(person.email);
            setCopied(true);
            clearTimeout(timer.current);
            timer.current = setTimeout(() => setCopied(false), 2000);
        } catch {
            window.location.href = `mailto:${person.email}`;
        }
    };

    const Icon = copied ? Check : Copy;

    return (
        <>
            <button
                type="button"
                onClick={handleCopy}
                className="group inline-flex min-h-11 max-w-full items-center gap-4 text-left text-[clamp(1rem,calc((100cqi-3rem)/14),2.5rem)] font-bold leading-tight tracking-tight text-ink-950 transition-colors duration-150 hover:text-cobalt-600"
            >
                <span className="whitespace-nowrap">{person.email}</span>
                <Icon
                    className={`h-6 w-6 shrink-0 transition-colors duration-150 ${
                        copied ? 'text-ok' : 'text-ink-500 group-hover:text-cobalt-600'
                    }`}
                />
                <span className="sr-only">{copied ? '' : '(copy email address)'}</span>
            </button>
            <span aria-live="polite" className="sr-only">
                {copied ? 'Email copied' : ''}
            </span>
        </>
    );
};

const Contact = () => {
    const [values, setValues] = useState(EMPTY);
    const [errors, setErrors] = useState({});
    const [attempted, setAttempted] = useState(false);
    const [status, setStatus] = useState('idle'); // idle | sending | success | error
    const [honeypot, setHoneypot] = useState('');
    const refs = { name: useRef(null), email: useRef(null), message: useRef(null) };
    const successRef = useRef(null);
    const focusNameAfterReset = useRef(false);

    // Move focus to whatever replaced the form, so it never drops to <body>.
    useEffect(() => {
        if (status === 'success') successRef.current?.focus();
        if (status === 'idle' && focusNameAfterReset.current) {
            focusNameAfterReset.current = false;
            refs.name.current?.focus();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [status]);

    const handleChange = ({ target: { name, value } }) => {
        setValues((v) => ({ ...v, [name]: value }));
        // Clear a field's error as soon as it becomes valid after a submit attempt.
        if (attempted && errors[name]) {
            const next = validate({ ...values, [name]: value });
            if (!next[name]) setErrors((e) => ({ ...e, [name]: undefined }));
        }
    };

    const handleBlur = ({ target: { name } }) => {
        if (!attempted) return;
        const next = validate(values);
        setErrors((e) => ({ ...e, [name]: next[name] }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (status === 'sending') return;
        setAttempted(true);

        const next = validate(values);
        setErrors(next);
        const firstInvalid = FIELD_ORDER.find((f) => next[f]);
        if (firstInvalid) {
            refs[firstInvalid].current?.focus();
            return;
        }

        // Bots fill hidden fields: pretend it worked, send nothing.
        if (honeypot) {
            setStatus('success');
            return;
        }

        setStatus('sending');
        try {
            await emailjs.send(
                import.meta.env.VITE_EMAILJS_SERVICE_ID,
                import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
                {
                    from_name: values.name.trim(),
                    from_email: values.email.trim(),
                    message: values.message.trim(),
                    to_name: 'Mathias',
                    to_email: person.email,
                },
                { publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY },
            );
            setStatus('success');
        } catch (error) {
            console.error(error);
            setStatus('error');
        }
    };

    const reset = () => {
        setValues(EMPTY);
        setErrors({});
        setAttempted(false);
        setHoneypot('');
        focusNameAfterReset.current = true;
        setStatus('idle');
    };

    const fieldProps = (name) => ({
        id: `contact-${name}`,
        name,
        ref: refs[name],
        value: values[name],
        onChange: handleChange,
        onBlur: handleBlur,
        'aria-invalid': errors[name] ? true : undefined,
        'aria-describedby': errors[name] ? `contact-${name}-error` : undefined,
        className: `${inputBase} ${errors[name] ? 'border-err' : 'border-ink-300'}`,
    });

    const sending = status === 'sending';

    return (
        <Section
            id="contact"
            title="Let’s work together"
            intro="Hiring in Belgium from February 2027? Send a message or download my CV. I reply within a few days."
        >
            <div className="grid-12 gap-y-12">
                <Reveal className="col-span-4 md:col-span-5">
                    {/* Container query: the address scales to its column, so it never wraps. */}
                    <div className="[container-type:inline-size]">
                        <CopyEmail />
                    </div>

                    <div className="mt-8 flex flex-wrap items-center gap-6">
                        <a
                            href={`mailto:${person.email}`}
                            className="link-wipe inline-flex min-h-11 items-center text-base text-ink-950"
                        >
                            Email me
                        </a>
                        <Button href={person.cv} download={person.cvFileName} variant="secondary">
                            <Download className="h-4 w-4" />
                            Download CV
                        </Button>
                    </div>
                </Reveal>

                <Reveal delay={0.1} className="col-span-4 md:col-span-6 md:col-start-7">
                    {/* Stays mounted, so the change is announced reliably. */}
                    <p aria-live="polite" className="sr-only">
                        {status === 'success' ? 'Message sent. Thanks, I’ll reply within a few days.' : ''}
                    </p>
                    <div className="border border-ink-950 bg-paper-50 p-6 md:p-10">
                        <AnimatePresence mode="wait" initial={false}>
                            {status === 'success' ? (
                                <motion.div
                                    key="success"
                                    ref={successRef}
                                    tabIndex={-1}
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.25, ease }}
                                    className="flex flex-col items-start gap-4 outline-none"
                                >
                                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-ok/10">
                                        <Check className="h-5 w-5 text-ok" />
                                    </span>
                                    <p className="text-2xl font-semibold tracking-tight text-ink-950">
                                        Thanks, your message is on its way. I’ll reply within a few days.
                                    </p>
                                    <Button variant="ghost" onClick={reset} className="-ml-5">
                                        Send another
                                    </Button>
                                </motion.div>
                            ) : (
                                <motion.form
                                    key="form"
                                    noValidate
                                    onSubmit={handleSubmit}
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.25, ease }}
                                    className="flex flex-col gap-8"
                                    aria-labelledby="contact-title"
                                >
                                    <Field id="contact-name" label="Name" error={errors.name}>
                                        <input type="text" autoComplete="name" placeholder="Jane Peeters" {...fieldProps('name')} />
                                    </Field>

                                    <Field id="contact-email" label="Email" error={errors.email}>
                                        <input
                                            type="email"
                                            autoComplete="email"
                                            inputMode="email"
                                            spellCheck={false}
                                            placeholder="jane@company.be"
                                            {...fieldProps('email')}
                                        />
                                    </Field>

                                    <Field id="contact-message" label="Message" error={errors.message}>
                                        <textarea
                                            rows={5}
                                            placeholder="Hi Mathias, we’re hiring for…"
                                            {...fieldProps('message')}
                                            className={`${fieldProps('message').className} resize-y`}
                                        />
                                    </Field>

                                    {/* Honeypot: hidden from people and assistive tech. */}
                                    <div aria-hidden="true" className="sr-only">
                                        <label htmlFor="contact-company">Company</label>
                                        <input
                                            id="contact-company"
                                            type="text"
                                            name="company"
                                            tabIndex={-1}
                                            autoComplete="off"
                                            value={honeypot}
                                            onChange={(e) => setHoneypot(e.target.value)}
                                        />
                                    </div>

                                    {status === 'error' && (
                                        <p role="alert" className="text-sm text-err">
                                            Something went wrong. Please email me directly at{' '}
                                            <a
                                                href={`mailto:${person.email}`}
                                                className="underline underline-offset-4 hover:text-ink-950"
                                            >
                                                {person.email}
                                            </a>
                                            .
                                        </p>
                                    )}

                                    <div>
                                        <Button type="submit" size="lg" magnetic disabled={sending} className="w-full sm:w-auto">
                                            {sending ? (
                                                <>
                                                    <Spinner />
                                                    Sending…
                                                </>
                                            ) : (
                                                'Send message'
                                            )}
                                        </Button>
                                    </div>
                                </motion.form>
                            )}
                        </AnimatePresence>
                    </div>
                </Reveal>
            </div>
        </Section>
    );
};

export default Contact;
