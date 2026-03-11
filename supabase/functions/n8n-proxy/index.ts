import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { webhookUrl, prompt, sessionId } = body;

    if (!webhookUrl) {
      return new Response(
        JSON.stringify({ error: 'URL do webhook não fornecida' }), 
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    console.log(`Encaminhando para n8n: ${webhookUrl}`);
    console.log(`Prompt: ${prompt}`);
    console.log(`Session ID: ${sessionId}`);

    // Faz a requisição para o n8n
    const n8nResponse = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        sessionId,
      }),
    });

    if (!n8nResponse.ok) {
      const errorText = await n8nResponse.text();
      console.error(`Erro do n8n: ${n8nResponse.status} - ${errorText}`);
      return new Response(
        JSON.stringify({ 
          error: `Erro ao comunicar com n8n: ${n8nResponse.status}`,
          details: errorText 
        }), 
        {
          status: n8nResponse.status,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const responseData = await n8nResponse.json();
    console.log('Resposta do n8n recebida:', responseData);

    return new Response(
      JSON.stringify(responseData),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Erro no proxy:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Erro desconhecido',
        hint: 'Verifique se o URL do webhook está acessível e se o n8n está rodando'
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
