import { useEffect, useRef, useState } from 'react';
import { IonInput, IonButton, IonIcon } from '@ionic/react';
import { sendOutline } from 'ionicons/icons';
import { toDate } from '../../Helpers/helpers';
import styles from './ChatBox.module.scss';

const hora = (ts) => toDate(ts)?.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }) ?? '';

// Lista de mensajes. "mine" = rol del que está viendo el chat ('user' o 'admin')
export const ChatBox = ({ messages, mine, emptyText }) => {
  const bottom = useRef(null);

  // baja automáticamente al último mensaje
  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  return (
    <div className={styles.messages}>
      {messages.length === 0 && <p className={styles.empty}>{emptyText}</p>}
      {messages.map((m) => (
        <div key={m.id} className={`${styles.msg} ${m.from === mine ? styles.mine : styles.theirs}`}>
          {m.text}
          <small>{hora(m.createdAt)}</small>
        </div>
      ))}
      <div ref={bottom} />
    </div>
  );
};

// Caja para escribir y enviar
export const ChatInput = ({ onSend, disabled }) => {
  const [text, setText] = useState('');

  const enviar = async () => {
    if (!text.trim()) return;
    const value = text;
    setText('');
    await onSend(value);
  };

  return (
    <div className={styles.inputRow}>
      <IonInput
        fill="outline"
        placeholder={disabled ? 'Sin conexión' : 'Escribe un mensaje...'}
        value={text}
        disabled={disabled}
        maxlength={500}
        onIonInput={(e) => setText(e.detail.value ?? '')}
        onKeyUp={(e) => e.key === 'Enter' && enviar()}
      />
      <IonButton disabled={disabled || !text.trim()} onClick={enviar}>
        <IonIcon slot="icon-only" icon={sendOutline} />
      </IonButton>
    </div>
  );
};
