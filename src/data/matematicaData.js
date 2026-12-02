/**
 * Arena do Cálculo — Matemática (Gerador Arcade Dinâmico com Cronômetro)
 * Cada execução cria novos desafios limpos e bem balanceados!
 */

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function buildOptions(correctValue) {
  const set = new Set([correctValue]);
  const offsets = [-12, -10, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 10, 12];

  let tries = 0;
  while (set.size < 4 && tries < 60) {
    tries += 1;
    const delta = offsets[randInt(0, offsets.length - 1)];
    const candidate = correctValue + delta;
    if (candidate >= 0 && candidate !== correctValue) {
      set.add(candidate);
    }
  }

  let fallback = 1;
  while (set.size < 4) {
    set.add(correctValue + fallback);
    fallback += 1;
  }

  const arr = Array.from(set);
  // Embaralhar (Fisher-Yates)
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = randInt(0, i);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }

  return {
    options: arr.map((n) => String(n)),
    correctIndex: arr.indexOf(correctValue),
  };
}

export function generateMathStage(stageNumber) {
  const questions = [];

  // FASE 1: Soma e Subtração (8 contas, 15s)
  if (stageNumber === 1) {
    for (let i = 0; i < 8; i += 1) {
      const isAdd = i % 2 === 0;
      let a, b, answer, expr;

      if (isAdd) {
        a = randInt(8, 45);
        b = randInt(5, 35);
        answer = a + b;
        expr = `${a} + ${b} = ?`;
      } else {
        a = randInt(20, 68);
        b = randInt(6, a - 4);
        answer = a - b;
        expr = `${a} − ${b} = ?`;
      }

      const { options, correctIndex } = buildOptions(answer);
      questions.push({
        id: `mat-1-${i}-${Date.now()}`,
        badge: isAdd ? 'SOMA TURBO' : 'SUBTRAÇÃO TURBO',
        timeLimit: 15,
        visual: { type: 'math-arcade', expression: expr, sublabel: 'Calcule rápido para ganhar bônus!' },
        prompt: 'Qual é o resultado exato desta operação?',
        options,
        correctIndex,
        explanation: `${expr.replace('?', String(answer))}!`,
      });
    }
    return questions;
  }

  // FASE 2: Multiplicação e Divisão (8 contas, 15s)
  if (stageNumber === 2) {
    for (let i = 0; i < 8; i += 1) {
      const isMul = i % 2 === 0;
      let answer, expr;

      if (isMul) {
        const a = randInt(3, 12);
        const b = randInt(2, 9);
        answer = a * b;
        expr = `${a} × ${b} = ?`;
      } else {
        const divisor = randInt(2, 9);
        const quotient = randInt(3, 12);
        const dividend = divisor * quotient;
        answer = quotient;
        expr = `${dividend} ÷ ${divisor} = ?`;
      }

      const { options, correctIndex } = buildOptions(answer);
      questions.push({
        id: `mat-2-${i}-${Date.now()}`,
        badge: isMul ? 'MULTIPLICAÇÃO' : 'DIVISÃO EXATA',
        timeLimit: 15,
        visual: { type: 'math-arcade', expression: expr, sublabel: 'Tabuada em velocidade máxima!' },
        prompt: 'Acerte o resultado antes do tempo acabar:',
        options,
        correctIndex,
        explanation: `${expr.replace('?', String(answer))}!`,
      });
    }
    return questions;
  }

  // FASE 3: Cálculos Mistos e Raciocínio Rápido (8 contas, 14s)
  if (stageNumber === 3) {
    for (let i = 0; i < 8; i += 1) {
      const kind = i % 3;
      let answer, expr, promptText, explanation;

      if (kind === 0) {
        // Expressão mista: a × b + c
        const a = randInt(3, 9);
        const b = randInt(2, 7);
        const c = randInt(4, 18);
        answer = a * b + c;
        expr = `(${a} × ${b}) + ${c} = ?`;
        promptText = 'Resolva primeiro os parênteses e encontre o total:';
        explanation = `${a} × ${b} = ${a * b}. Somando ${c}, temos ${answer}!`;
      } else if (kind === 1) {
        // Número oculto: ? + a = total
        const hidden = randInt(7, 29);
        const a = randInt(6, 25);
        const total = hidden + a;
        answer = hidden;
        expr = `? + ${a} = ${total}`;
        promptText = 'Qual número está escondido no ponto de interrogação?';
        explanation = `${total} − ${a} = ${hidden}! Logo, ${hidden} + ${a} = ${total}.`;
      } else {
        // Dobro ou Metade
        const isHalf = i % 2 === 1;
        if (isHalf) {
          const half = randInt(9, 36);
          const full = half * 2;
          answer = half;
          expr = `Metade de ${full}`;
          promptText = `Quanto é a METADE de ${full}?`;
          explanation = `${full} ÷ 2 = ${half}!`;
        } else {
          const base = randInt(12, 42);
          answer = base * 2;
          expr = `Dobro de ${base}`;
          promptText = `Quanto é o DOBRO de ${base}?`;
          explanation = `${base} × 2 = ${answer}!`;
        }
      }

      const { options, correctIndex } = buildOptions(answer);
      questions.push({
        id: `mat-3-${i}-${Date.now()}`,
        badge: 'RACIOCÍNIO RÁPIDO',
        timeLimit: 14,
        visual: { type: 'math-arcade', expression: expr, sublabel: 'Mantenha o combo ativo!' },
        prompt: promptText,
        options,
        correctIndex,
        explanation,
      });
    }
    return questions;
  }

  // FASE 5: Super Chefe — Mestre 64 (Porcentagens + Contas Relâmpago em 10s!)
  if (stageNumber === 5) {
    for (let i = 0; i < 10; i += 1) {
      const mode = i % 4;
      let answer, expr, promptText, explanation;

      if (mode === 0) {
        // 50% de número par
        const half = randInt(12, 65);
        const full = half * 2;
        answer = half;
        expr = `50% de ${full} = ?`;
        promptText = 'Porcentagem Turbo! Quanto é 50% (metade)?';
        explanation = `50% é sempre a metade: ${full} ÷ 2 = ${half}!`;
      } else if (mode === 1) {
        // 10% de múltiplo de 10
        const tenth = randInt(4, 35);
        const full = tenth * 10;
        answer = tenth;
        expr = `10% de ${full} = ?`;
        promptText = 'Dica: 10% é dividir por 10! Quanto vale?';
        explanation = `${full} ÷ 10 = ${tenth}!`;
      } else if (mode === 2) {
        // 25% de múltiplo de 4
        const quarter = randInt(5, 25);
        const full = quarter * 4;
        answer = quarter;
        expr = `25% de ${full} = ?`;
        promptText = 'Quanto é 25% (um quarto) deste valor?';
        explanation = `25% é dividir por 4: ${full} ÷ 4 = ${quarter}!`;
      } else {
        // Expressão relâmpago (a + b) × c
        const a = randInt(3, 9);
        const b = randInt(2, 8);
        const c = randInt(2, 6);
        answer = (a + b) * c;
        expr = `(${a} + ${b}) × ${c} = ?`;
        promptText = 'SUPER CHEFE 10s! Resolva os parênteses primeiro:';
        explanation = `${a} + ${b} = ${a + b}, e ${a + b} × ${c} = ${answer}!`;
      }

      const { options, correctIndex } = buildOptions(answer);
      questions.push({
        id: `mat-5-${i}-${Date.now()}`,
        badge: 'SUPER CHEFE MESTRE 64 👑',
        timeLimit: 10,
        visual: { type: 'math-arcade', expression: expr, sublabel: 'MODO TURBO — 10 SEGUNDOS!' },
        prompt: promptText,
        options,
        correctIndex,
        explanation,
      });
    }
    return questions;
  }

  // FASE 4: Chefe Cronometrado (10 desafios velozes, 12s!)
  for (let i = 0; i < 10; i += 1) {
    const mode = i % 4;
    let answer, expr, promptText, explanation;

    if (mode === 0) {
      const a = randInt(4, 12);
      const b = randInt(3, 9);
      const c = randInt(3, 15);
      answer = a * b - c;
      expr = `(${a} × ${b}) − ${c} = ?`;
      promptText = 'DESAFIO DO CHEFE! Resolva a expressão:';
      explanation = `${a} × ${b} = ${a * b}. Subtraindo ${c}, fica ${answer}!`;
    } else if (mode === 1) {
      const x = randInt(3, 11);
      const factor = randInt(3, 8);
      const total = x * factor;
      answer = x;
      expr = `? × ${factor} = ${total}`;
      promptText = 'Descubra o número secreto do Chefe:';
      explanation = `${total} ÷ ${factor} = ${x}!`;
    } else if (mode === 2) {
      const a = randInt(15, 45);
      const b = randInt(15, 45);
      const c = randInt(5, 20);
      answer = a + b + c;
      expr = `${a} + ${b} + ${c} = ?`;
      promptText = 'Soma tripla em alta velocidade!';
      explanation = `${a} + ${b} = ${a + b}, e ${a + b} + ${c} = ${answer}!`;
    } else {
      const base = randInt(2, 10);
      answer = base * base;
      expr = `${base}² (${base} × ${base}) = ?`;
      promptText = 'Potência Arcade! Quanto vale este quadrado?';
      explanation = `${base}² significa ${base} × ${base} = ${answer}!`;
    }

    const { options, correctIndex } = buildOptions(answer);
    questions.push({
      id: `mat-4-${i}-${Date.now()}`,
      badge: 'CHEFE DO CRONÔMETRO ⚡',
      timeLimit: 12,
      visual: { type: 'math-arcade', expression: expr, sublabel: '12 segundos no relógio!' },
      prompt: promptText,
      options,
      correctIndex,
      explanation,
    });
  }

  return questions;
}
