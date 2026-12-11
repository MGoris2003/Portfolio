import { stack } from '../content/about.js';

/** Tech stack as three ruled columns of plain lists. */
const Stack = () => (
    <div>
        <h3 className="sr-only">Tech stack</h3>
        <dl className="grid gap-x-6 gap-y-10 md:grid-cols-3">
            {stack.map(({ group, items }) => (
                <div key={group} className="border-t border-ink-950 pt-4">
                    <dt className="label">{group}</dt>
                    <dd className="mt-4">
                        <ul className="space-y-1 text-lg font-medium text-ink-950">
                            {items.map((item) => (
                                <li key={item}>{item}</li>
                            ))}
                        </ul>
                    </dd>
                </div>
            ))}
        </dl>
    </div>
);

export default Stack;
