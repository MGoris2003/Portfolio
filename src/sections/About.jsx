import Section from '../components/ui/Section.jsx';
import Stack from '../components/Stack.jsx';
import { bio } from '../content/about.js';
import { person } from '../content/site.js';

const [lead, ...rest] = bio;

/** Lead sentence set large across the grid, the rest in a narrow column, then the stack in three columns. */
const About = () => (
    <Section id="about" title="About me">
        <div className="grid-12 gap-y-12 md:gap-y-20">
            <p className="col-span-4 text-lead font-semibold text-ink-950 md:col-span-10">{lead}</p>

            <div className="col-span-4 space-y-6 md:col-span-6 md:col-start-3">
                {rest.map((paragraph) => (
                    <p key={paragraph} className="text-lg text-ink-700">
                        {paragraph}
                    </p>
                ))}
                <p className="label">Based in {person.location}</p>
            </div>

            <div className="col-span-4 md:col-span-12">
                <Stack />
            </div>
        </div>
    </Section>
);

export default About;
