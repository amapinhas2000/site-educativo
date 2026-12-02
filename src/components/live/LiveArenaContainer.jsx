import React, { useState } from 'react';
import { LiveArenaEntry } from './LiveArenaEntry';
import { LiveHostView } from './LiveHostView';
import { LiveStudentView } from './LiveStudentView';

/**
 * Orquestrador da Arena Ao Vivo 64 (Entrada ↔ Professor Telão ↔ Aluno)
 */
export function LiveArenaContainer({
  currentPlayer,
  initialPin = '',
  onSaveArenaXp,
  onExitArena,
}) {
  const [role, setRole] = useState('entry'); // 'entry' | 'host' | 'student'
  const [studentSession, setStudentSession] = useState(null); // { pin, participantId, room }

  if (role === 'host') {
    return (
      <LiveHostView
        onExit={() => {
          setRole('entry');
        }}
      />
    );
  }

  if (role === 'student' && studentSession) {
    return (
      <LiveStudentView
        pin={studentSession.pin}
        participantId={studentSession.participantId}
        initialRoom={studentSession.room}
        onSaveArenaXp={onSaveArenaXp}
        onLeave={() => {
          setStudentSession(null);
          setRole('entry');
        }}
      />
    );
  }

  return (
    <LiveArenaEntry
      currentPlayer={currentPlayer}
      initialPin={initialPin}
      onJoinedAsStudent={(session) => {
        setStudentSession(session);
        setRole('student');
      }}
      onEnterHostSetup={() => setRole('host')}
      onBack={onExitArena}
    />
  );
}
