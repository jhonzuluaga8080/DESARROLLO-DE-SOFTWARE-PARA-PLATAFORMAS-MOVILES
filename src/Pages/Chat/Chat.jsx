import { useParams } from 'react-router-dom';
import { IonText } from '@ionic/react';
import PageLayout from '../../Components/Shared/PageLayout';
import { ChatBox, ChatInput } from '../../Components/Index/ChatBox';
import { useAuth } from '../../Context/AuthContext';
import { useChat } from '../../Hooks/useChat';
import { useNetwork } from '../../Hooks/useNetwork';
import styles from './Chat.module.scss';

// Misma página para dos casos:
//  - Cliente  → /chat            (habla con la cafetería)
//  - Admin    → /admin/chats/:uid (responde a un cliente)
const Chat = () => {
  const { uid: paramUid } = useParams();
  const { user, isAdmin } = useAuth();
  const { isOnline } = useNetwork();

  const threadUid = isAdmin ? paramUid : user.uid;
  const { messages, thread, error, send } = useChat(threadUid, { asAdmin: isAdmin, email: user.email });

  const titulo = isAdmin ? thread?.userEmail ?? 'Cliente' : 'Chat con la cafetería';

  return (
    <PageLayout
      title={titulo}
      back={isAdmin ? '/admin/chats' : undefined}
      footer={<ChatInput onSend={send} disabled={!isOnline} />}
    >
      <p className={styles.hint}>Los mensajes llegan en tiempo real.</p>
      {error && <IonText color="danger"><p>{error}</p></IonText>}
      <ChatBox
        messages={messages}
        mine={isAdmin ? 'admin' : 'user'}
        emptyText={isAdmin ? 'Todavía no hay mensajes.' : '¿Tienes dudas sobre tu pedido? Escríbenos 👋'}
      />
    </PageLayout>
  );
};

export default Chat;
