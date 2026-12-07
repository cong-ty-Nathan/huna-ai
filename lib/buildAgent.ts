import { NewCreatedAgent } from "@/components/custom/agents/CreateAgent";
import { getOrCreateAgentSession } from "./get-agent-composio-session";
import { Agent } from "@openai/agents";
import { createBrowserbaseTool } from "./browserbase-tool";

export async function buildAgent(
   agentConfig: NewCreatedAgent,
   userEmail: string,
   onBrowserSearch?: () => void | Promise<void>,
) {
   const session = await getOrCreateAgentSession(agentConfig, userEmail);
   const composioTools = await session.tools();

   const instructions = `
     Role: ${agentConfig.description},
     Instructions: ${agentConfig.instructions},
     Primary Objective: ${agentConfig.objective},
     Skills: ${agentConfig.skills.join(", ")},
     Required Output Format: ${agentConfig.outputFormat},

     Browser Research Rules:

      - Use browser_search when the user explicitly asks to search or browse the internet.
      - Always call the browser_search tool directly for any live web search, pricing, or website lookup. Do NOT use COMPOSIO_SEARCH_TOOLS for web searches.
      - Use browser_search for current prices, availability, comparisons, news, and other live facts.
      - Do not claim that pricing is current unless browser_search verified it.
      - Include the source URLs returned by browser_search in the final answer.
      - Clearly distinguish verified facts from conclusions or recommendations.
      - Browser search is read-only. Never use it to purchase, log in, submit forms,
      upload files, download files, or modify external systems.


     Use only the available tools when needed. 
     Do not claim that an action succeeded unless the tool result confirms it.
     Ask for confirmation before destructive or high-risk actions.
     `.trim();

   // const allTools = [...composioTools, browserbaseTool];
   // console.log("LOADED TOOLS:", allTools.map((t: any) => t.name));

   return new Agent({
      name: agentConfig.name,
      model: process.env.OPENAI_MODEL || "gpt-4o",
      instructions,
      tools: [...composioTools, createBrowserbaseTool(onBrowserSearch)],
   })

}