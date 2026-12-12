import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Share2, ArrowRight, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { ResilientImage } from '../components/ResilientImage.tsx';
import type { ArchetypeName } from '../shared/types.ts';

const ARCHETYPE_ADVENTURE_PHOTO: Record<ArchetypeName, string> = {
  'Safari Explorer': '/src/assets/images/adventure_balloon_safari_1794845082903.jpg',
  'Mountain Conqueror': '/src/assets/images/mountain_kilimanjaro_trail_1794842322450.jpg',
  'Culture Hunter': '/src/assets/images/scenery_baobab_twilight_1794843755555.jpg',
  'Water Adventurer': '/src/assets/images/adventure_rafting_nile_1794845081747.jpg',
  'Wildlife Photographer': '/src/assets/images/adventure_gorilla_trek_1794845082419.jpg',
};

export const QuizPage: React.FC = () => {
  const { data, apiFetch, refresh, showToast, navigate } = useApp();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<{ questionId: string; optionId: string }[]>([]);
  const [result, setResult] = useState<{
    primary: ArchetypeName;
    secondary: ArchetypeName;
    breakdown: Record<ArchetypeName, number>;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!data) return null;

  const questions = data.quizQuestions;
  const currentQ = questions[step];

  const handleSelect = async (optionId: string) => {
    const nextAnswers = [...answers, { questionId: currentQ.id, optionId }];
    setAnswers(nextAnswers);

    if (step + 1 < questions.length) {
      setStep(step + 1);
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch('/api/quiz/submit', {
        method: 'POST',
        body: JSON.stringify({ answers: nextAnswers }),
      });
      setResult({
        primary: res.primary,
        secondary: res.secondary,
        breakdown: res.breakdown,
      });
      await refresh();
      showToast(`Archetype unlocked: ${res.primary} (+100 XP)`);
    } catch (err: any) {
      showToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    const matchingGuide =
      result.primary === 'Mountain Conqueror'
        ? data.guides[2]
        : result.primary === 'Culture Hunter'
        ? data.guides[3]
        : result.primary === 'Water Adventurer'
        ? data.guides[4]
        : data.guides[0];

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-[#1B4332] text-[#FAF8F3] overflow-hidden border-2 border-[#D4A33A] shadow-xl"
        >
          <div className="relative h-48 w-full">
            <ResilientImage
              src={ARCHETYPE_ADVENTURE_PHOTO[result.primary]}
              alt={`${result.primary} field adventure`}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1B4332] via-[#1B4332]/40 to-transparent" aria-hidden="true" />
          </div>
          <div className="p-8 pt-4">
            <div className="flex items-center justify-between gap-4">
              <span className="font-stamp text-xs text-[#D4A33A]">EXPLORER MATCHMAKING RESULT</span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(`I am a ${result.primary} (${result.secondary} secondary) on EastQuest Africa!`);
                  showToast('Copied shareable archetype card');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-xs cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" /> Share Card
              </button>
            </div>

            <h1 className="font-editorial text-4xl sm:text-5xl font-bold mt-3">{result.primary}</h1>
            <p className="text-sm text-[#FAF8F3]/80 mt-2">
              Secondary Archetype: <strong className="text-[#D4A33A]">{result.secondary}</strong>
            </p>

            <div className="mt-6 space-y-3">
              {(Object.entries(result.breakdown) as [ArchetypeName, number][])
                .sort((a, b) => b[1] - a[1])
                .map(([name, pct]) => (
                  <div key={name}>
                    <div className="flex justify-between text-xs font-stamp mb-1">
                      <span>{name}</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-black/30 overflow-hidden">
                      <div className="h-full bg-[#D4A33A]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/gems')}
                className="px-5 py-2.5 rounded-xl bg-[#D4A33A] text-[#1C1D1A] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                See Matched Hidden Gems <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => navigate(`/guides/${matchingGuide.slug}`)}
                className="px-5 py-2.5 rounded-xl border border-white/30 text-xs font-medium cursor-pointer"
              >
                Matched Guide: {matchingGuide.name}
              </button>
              <button
                type="button"
                onClick={() => {
                  setResult(null);
                  setAnswers([]);
                  setStep(0);
                }}
                className="px-4 py-2.5 rounded-xl text-xs text-white/75 inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Retake
              </button>
            </div>
          </div>
        </motion.section>
      </div>
    );
  }

  const pct = Math.round(((step + 1) / questions.length) * 100);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <div className="flex items-center justify-between text-xs font-stamp text-[#D4A33A]">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> QUESTION {step + 1} OF {questions.length}
          </span>
          <span>{pct}%</span>
        </div>
        <div className="h-2 rounded-full bg-[#1E211B] mt-2 overflow-hidden">
          <div className="h-full bg-[#D4A33A] transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <motion.div
        key={currentQ.id}
        initial={{ opacity: 0, x: 16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.2 }}
        className="rounded-2xl bg-[#1B1E18] border border-white/10 overflow-hidden"
      >
        <div className="relative h-36 w-full">
          <ResilientImage
            src={Object.values(ARCHETYPE_ADVENTURE_PHOTO)[step % Object.values(ARCHETYPE_ADVENTURE_PHOTO).length]}
            alt="East African expedition landscape"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1B1E18] via-[#1B1E18]/35 to-transparent" aria-hidden="true" />
        </div>
        <div className="p-6 sm:p-8 pt-4">
          <h1 className="font-editorial text-2xl sm:text-3xl font-bold">{currentQ.prompt}</h1>
          <div className="mt-6 space-y-3">
            {currentQ.options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                disabled={submitting}
                onClick={() => handleSelect(opt.id)}
                className="w-full text-left p-4 min-h-[48px] rounded-xl border border-white/15 hover:border-[#D4A33A] hover:bg-[#23261F] text-sm font-medium transition-colors cursor-pointer"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
