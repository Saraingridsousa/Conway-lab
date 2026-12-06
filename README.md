# Conway Lab · Jogo da Vida

Simulador interativo do autômato celular de John Conway em **JavaScript e WebGL**. A grade de 60 × 40 células roda no navegador, sem bibliotecas e sem instalação.

**[Abrir a demo no navegador](https://saraingridsousa.github.io/conway-lab/)**

## Como rodar

Baixe o código em **Code → Download ZIP**, extraia os arquivos e abra `index.html` no navegador. O tabuleiro começa com um planador. O WebGL é o modo principal de renderização; quando não está disponível, a demo usa Canvas 2D mantendo os mesmos controles e regras.

- **Clique ou toque** na grade para alternar o estado de uma célula. No teclado, use as setas e Espaço.
- **Iniciar / Pausar** deixa a evolução automática; **Avançar geração** permite estudar um passo por vez.
- **Carregar padrão**, **Limpar** e **Aleatório** permitem explorar condições iniciais. Ajuste a velocidade com o controle deslizante.
- **Envolver bordas** conecta os lados opostos da grade; por padrão, os limites externos são considerados mortos.

## Regras (B3/S23)

Cada célula consulta as oito posições ao redor. Uma célula viva sobrevive com 2 ou 3 vizinhas vivas. Uma célula morta nasce com exatamente 3. Nos demais casos, o próximo estado é morto. Todas as células mudam simultaneamente, usando apenas a geração anterior.

## Estrutura do código

| Arquivo | Responsabilidade |
| --- | --- |
| `index.html` | Interface responsiva e controles. |
| `conway.js` | Calcula a próxima geração sem alterar a grade de entrada. |
| `app.js` | Controla a simulação e envia os estados para uma textura renderizada por WebGL. |
| `conway.test.js` | Testes automatizados para regras, padrões e bordas. |

## Testes

Execute `node --test conway.test.js` em um ambiente com Node.js. Os testes cobrem célula isolada, bloco estável, oscilador, planador e bordas conectadas.

## Roteiro de demonstração

1. **Bloco:** carregue o preset e avance. A forma fica estável.
2. **Pisca-pisca:** avance duas vezes. A forma recupera a orientação inicial.
3. **Planador:** avance quatro vezes. O padrão se desloca uma célula na diagonal.
4. **Célula isolada:** limpe a grade, crie uma única célula e avance. Ela desaparece por falta de vizinhas.
