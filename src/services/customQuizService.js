/**
 * Serviço de Quizzes Personalizados Salvos do Professor
 * Usa Supabase (`saber64_custom_quizzes`) + fallback automático em `localStorage`
 */

import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

const LOCAL_QUIZZES_KEY = 'saber64_custom_quizzes_v1';

function readLocalQuizzes() {
  try {
    const raw = localStorage.getItem(LOCAL_QUIZZES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalQuizzes(list) {
  localStorage.setItem(LOCAL_QUIZZES_KEY, JSON.stringify(list));
}

export const customQuizService = {
  async listQuizzes() {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('saber64_custom_quizzes')
          .select('*')
          .order('created_at', { ascending: false });
        if (!error && Array.isArray(data)) {
          writeLocalQuizzes(data);
          return data;
        }
      } catch {
        // fallback local
      }
    }
    return readLocalQuizzes();
  },

  async saveQuiz({ title, questions }) {
    const cleanTitle = (title || '').trim();
    if (cleanTitle.length < 2 || !Array.isArray(questions) || questions.length === 0) {
      return { ok: false, error: 'Dê um título e adicione pelo menos 1 pergunta.' };
    }

    const quiz = {
      id: `quiz-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: cleanTitle,
      questions,
      created_at: new Date().toISOString(),
    };

    const local = [quiz, ...readLocalQuizzes()];
    writeLocalQuizzes(local);

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('saber64_custom_quizzes').upsert(quiz);
      } catch {
        // mantém no localStorage
      }
    }

    return { ok: true, quiz };
  },

  async deleteQuiz(id) {
    const next = readLocalQuizzes().filter((q) => q.id !== id);
    writeLocalQuizzes(next);

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('saber64_custom_quizzes').delete().eq('id', id);
      } catch {
        // ignore
      }
    }
    return true;
  },
};
