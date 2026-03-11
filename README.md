# Datajud (Assistente Jurídico)

Este projeto foi gerado usando o [Angular CLI](https://github.com/angular/angular-cli) versão 19.

O projeto é um Assistente Jurídico construído para consulta de processos via Chat consumindo uma Edge Function do Supabase (que por sua vez consome APIs de modelos avançados de IA como o Google Gemini). O visual e os estilos foram desenvolvidos com Tailwind CSS, adotando suporte para Modo Claro e Escuro.

## Servidor de Desenvolvimento

Para rodar o projeto localmente em ambiente de desenvolvimento, utilize:

```bash
npm run start
# ou
ng serve
```

Navegue até `http://localhost:4200/` no seu navegador. O aplicativo irá recarregar automaticamente caso você modifique algum dos arquivos fonte.

## Geração de Códigos (Scaffolding)

O Angular CLI inclui ferramentas poderosas de geração de código. Para criar um componente novo, por exemplo, execute:

```bash
ng generate component nome-do-componente
```

Você também pode utilizar `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Gerando a Build (Produção)

Para compilar o projeto para o ambiente de produção, execute:

```bash
ng build
```

Esta ação irá compilar seu projeto e salvar todos os arquivos otimizados e minificados no diretório `dist/`.

## Mais Informações

Para consultar opções detalhadas do Angular e referências de comando da CLI, sinta-se à vontade para visitar a página [Visão Geral e Referência de Comandos do Angular CLI](https://angular.dev/tools/cli).
