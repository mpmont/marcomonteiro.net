# Site em PT e EN

## Intenção
O site passa a existir em português e inglês, para chegar também a clientes de consultoria e formação fora de Portugal. Quem chega vê a língua do browser; sem PT nem EN no browser, vê inglês. Há um seletor para mudar à mão.

## Objetivos
- Duas versões completas: `/pt/` e `/en/`, com o mesmo conteúdo.
- `/` reencaminha (302) conforme `Accept-Language`: PT se `pt` aparecer antes de `en` com q>0, senão EN. Sem cabeçalho (robôs) → EN.
- Seletor "PT · EN" no topo (junto ao botão Menu) e dentro do menu; aponta para a mesma secção na outra língua, nunca para `/`.
- SEO: `hreflang` pt-PT / en / x-default (`/`), canonical por língua, `<html lang>` certo, sitemap com as duas URLs, JSON-LD por língua.
- `og.png` (PT) e `og-en.png` (EN).
- 404 bilingue.

## Fora de âmbito
- Guardar a escolha manual entre visitas (decisão do Marco: nova visita a `/` volta a decidir pelo browser).
- Traduzir o blog.

## Anti-objetivos
- Nada de cookies, `localStorage` ou recursos de terceiros: o texto de privacidade tem de continuar verdadeiro.
- Nada de scripts inline nem afrouxar a CSP.
- Sem flash/redirect em JavaScript no carregamento.

## Restrições
- Astro estático, Apache com `.htaccess` (mod_rewrite). CSP `script-src 'self'`.
- Fontes subsetadas (Latin-1 + pontuação): EN cabe no subset atual.
- Âncoras de secção podem ter nomes por língua (`#consultoria` / `#consulting`); o seletor faz o mapeamento.

## Abordagens
1. **Escolhida: `/pt/` + `/en/`, `/` negociado pelo Apache.** Sem JS, funciona com a CSP, robôs veem EN, cada língua tem URL própria e indexável. Custo: a raiz deixa de ser uma página.
2. PT em `/`, EN em `/en/`, deteção em JS. Exige script no carregamento (flash), e o link "PT" para `/` voltaria a reencaminhar quem tem browser EN, o que obrigaria a guardar a escolha. Rejeitada.
3. Uma só página com as duas línguas e troca por JS. Duplica o peso, mau para SEO, depende de JS. Rejeitada.

## Decisões do Marco
- Abordagem 1, seletor no topo e no menu, `hreflang`, `og-en.png`, 404 bilingue.
- Tradução feita pelo Claude, revista pelo Marco. Recomendações em PT traduzidas com nota "translated from Portuguese".
- A escolha manual não é guardada.

## Deixado ao implementador
- Como organizar os textos (ficheiros de dicionário por componente vs. campos `_en` nas coleções).
- Nomes das âncoras em inglês.
- Desenho visual do seletor, dentro do sistema existente.
