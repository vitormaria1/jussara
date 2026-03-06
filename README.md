# J.U.S.S.A.R.A

Aplicação web da assistente virtual contábil **J.U.S.S.A.R.A** para o escritório **"Prazer eu sou seu contador"**.

## O que já existe no projeto

- `index.html`: estrutura da interface (painel futurista, chat, atalhos, acessibilidade).
- `styles.css`: tema visual em tons de azul (estilo futurista/JARVIS), responsivo e com foco em contraste.
- `script.js`: lógica funcional do chat, respostas contábeis, histórico local, entrada/saída por voz e ações rápidas.

## Funcionalidades

- Chat funcional com envio de perguntas.
- Respostas orientadas para temas contábeis (MEI, Simples, folha, regime tributário etc.).
- Atalhos para perguntas comuns.
- Cálculo rápido por texto (ex.: `calcular 6% de 35000`).
- Histórico persistente no navegador (`localStorage`).
- Reconhecimento de voz (quando suportado pelo navegador).
- Leitura das respostas por voz (TTS opcional).
- Interface responsiva e acessível (`aria-live`, labels semânticos, foco visível).

## Executar localmente

```bash
python3 -m http.server 4173 --directory /workspace/jussara
```

Depois abra no navegador:

- `http://localhost:4173`

## Validação rápida

```bash
node --check script.js
```
