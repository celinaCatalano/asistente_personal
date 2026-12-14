import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

if (!process.env.OPENAI_API_KEY) {
  console.error("Falta OPENAI_API_KEY. Configurala antes de iniciar.");
  process.exit(1);
}

const terminal = readline.createInterface({ input, output });
const messages = [
  {
    role: "system",
    content: "Respondé en el idioma del usuario. Sé claro y no afirmes tener acceso a repositorios o Jira si no se te proporcionó una integración."
  }
];

console.log('Asistente listo. Escribí "salir" para terminar.');

try {
  while (true) {
    const text = (await terminal.question("> ")).trim();
    if (text.toLowerCase() === "salir") break;
    if (!text) continue;

    const conversation = [...messages, { role: "user", content: text }];

    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: conversation
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error?.message ?? `Error HTTP ${response.status}`);
      }

      const answer = data.choices?.[0]?.message?.content;
      if (!answer) throw new Error("La API no devolvió una respuesta.");

      console.log(`\n${answer}\n`);
      messages.push({ role: "user", content: text });
      messages.push({ role: "assistant", content: answer });
    } catch (error) {
      console.error(`No se pudo responder: ${error.message}`);
    }
  }
} finally {
  terminal.close();
}
