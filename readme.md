# Agenda do Dia

<div align="center">
  <img src="./assets/logo.png" alt="Logo Agenda do Dia" />
</div>

Aplicativo mobile em **React Native + Expo** para organização escolar, permitindo que alunos, professores e diretores consultem e gerenciem grades horárias, próximos eventos e perfil de usuário com persistência local em **SQLite**.

---

## Tecnologias

- **Expo SDK 58** (`expo ~58.1.0`)
- **React 19.3** & **React Native 0.88**
- **React Navigation v7** (`@react-navigation/native` + `@react-navigation/stack`)
- **Expo SQLite** (`expo-sqlite`)
- **Expo Image Picker** (`expo-image-picker`)

---

## Estrutura do Projeto

```text
agenda_do_dia/
├── assets/                     # Imagens, ícones, splash e logo
├── src/
│   ├── components/             # Componentes reutilizáveis de UI e modais
│   │   ├── AnimatedLogo.js
│   │   ├── ErrorModal.js
│   │   ├── EventFormModal.js
│   │   ├── EventsList.js
│   │   ├── ProfileModal.js
│   │   ├── ScheduleFormModal.js
│   │   ├── ScheduleTable.js
│   │   └── SelectionModal.js
│   ├── constants/              # Paleta de cores, espaçamentos e opções fixas
│   │   ├── options.js
│   │   └── theme.js
│   ├── database/               # Camada de persistência SQLite
│   │   ├── connection.js
│   │   ├── eventRepository.js
│   │   ├── index.js
│   │   ├── scheduleRepository.js
│   │   ├── schema.js
│   │   ├── seed.js
│   │   └── userRepository.js
│   ├── navigation/             # Configuração das rotas
│   │   └── AppNavigator.js
│   ├── screens/                # Telas principais da aplicação
│   │   ├── HomeScreen.js
│   │   ├── LoginScreen.js
│   │   └── RegisterScreen.js
│   └── utils/                  # Utilitários e validações
│       └── validators.js
├── App.js                      # Entrypoint e inicialização do banco de dados
├── app.json                    # Configurações e plugins do Expo
├── babel.config.js
└── package.json
```

---

## Como Executar

### Pré-requisitos
- [Node.js](https://nodejs.org/)
- [Git](https://git-scm.com/)
- Aplicativo **Expo Go** no dispositivo físico ou emulador Android/iOS

### Instalação e Execução

```bash
# Instalar dependências
npm install

# Iniciar o servidor Expo
npx expo start
```

---

## Autores

Gabriel Matt ([LinkedIn](https://www.linkedin.com/in/gabrielcortesduarte/)) e João Washington ([LinkedIn](https://www.linkedin.com/in/jo%C3%A3o-washington-mendes-57a6a3297/)).
