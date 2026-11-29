import { AIChatbotCard, type AIChatbot } from './AIChatbotCard';

const CHATBOTS: AIChatbot[] = [
  {
    id: 'alpha',
    name: 'Alpha',
    declaration: 'Gérard’s nest report is in Gamma.',
    avatar: '/chatbots/alpha.svg',
    accent: '#13D8FF',
    glow: 'rgba(0, 199, 255, .18)',
  },
  {
    id: 'beta',
    name: 'Beta',
    declaration: 'The nest report is not in me.',
    avatar: '/chatbots/beta.svg',
    accent: '#FF3657',
    glow: 'rgba(255, 40, 75, .2)',
  },
  {
    id: 'gamma',
    name: 'Gamma',
    declaration: 'Alpha is telling the truth.',
    avatar: '/chatbots/gamma.svg',
    accent: '#B68AFF',
    glow: 'rgba(169, 119, 255, .2)',
  },
];

export function ChatbotSection() {
  return (
    <section aria-label="Statements from the three archive chatbots" className="grid grid-cols-3 gap-2.5 sm:gap-5">
      {CHATBOTS.map((chatbot) => (
        <AIChatbotCard key={chatbot.id} chatbot={chatbot} />
      ))}
    </section>
  );
}
