# Controle DIY — carcaça 3D paramétrica

Criei uma base de controle com formato simétrico para você adaptar à sua eletrônica.
Este é um **protótipo dimensional**, com encaixes genéricos. Ainda não foi fabricado nem testado com componentes reais.

## Abrir e usar

- **visualizador.html**: abra no navegador. Arraste para girar, use a roda do mouse para aproximar e escolha a vista explodida ou o interior da base. Funciona sem internet. Permite ajustar a espessura da parede e os diâmetros das aberturas e baixar cada metade em STL.
- **carcaca_superior.obj** e **carcaca_inferior.obj**: malhas 3D já geradas, importáveis em programas que aceitam OBJ. Unidades: **milímetros**. Importar na escala 1:1. Se o programa perguntar a unidade, selecionar mm.
- **controle_parametrico.scad**: fonte CAD editável para OpenSCAD. Permite alterar medidas, posições e fixações.
- **previa.svg**: imagem estática do modelo, com comandos ilustrativos.
- **verificacao.json**: relatório das verificações da malha.
- **geometria.js**: gerador numérico utilizado no visualizador; o HTML também inclui uma cópia para funcionar sozinho.

No visualizador, clique em **Aplicar dimensões** depois de alterar os controles e aguarde a geração terminar antes de exportar. Os OBJ fornecidos são a versão padrão; eles não mudam quando você ajusta o visualizador.

## Dimensões iniciais

| Característica | Medida / descrição |
|---|---|
| Carcaça montada | Aproximadamente 166 × 117 × 32 mm |
| Parede e face | 2,4 mm nominais |
| Aberturas dos dois analógicos | Ø 24 mm; centros em X = ±27, Y = -14 |
| Quatro botões de ação | Ø 10,4 mm; centros em (48,33), (59,22), (48,11), (37,22) |
| Direcional | Cruz de 26,6 mm, braço de 8,6 mm; centro em (-48,22) |
| Dois botões auxiliares | Ø 6,6 mm; centros em (±10,27) |
| Botão central | Ø 8,4 mm; centro em (0,8) |
| Passagem de cabo / USB | Abertura de 12 × 7 mm na frente; não é um suporte de conector |
| Janelas de ombro | Quatro aberturas de 21 × 6,6 mm; centros X = ±48 e Z = -7,5 / 6,5 |
| Fechamento | Quatro colunas Ø 9,6 mm; furo piloto superior Ø 2,2 mm e passagem inferior Ø 2,8 mm |
| Cabeça do parafuso | Rebaixo inferior Ø 5,4 mm, profundidade 4,5 mm |
| Rebordo | 1,6 mm acima da emenda, com folga radial nominal de 0,35 mm |
| Apoios genéricos da placa | Quatro pilares Ø 7,6 mm, furos Ø 2,2 mm; espaçamento entre centros de 30 × 23 mm |

X é esquerda/direita; Y positivo aponta para os gatilhos; Z aponta para a face dos botões.
A linha de união das duas metades está em Z = 0. A face superior está em Z = 16 e a inferior em Z = -16.
A tampa inferior isolada chega a Z = 1,6 devido ao rebordo.

## O que ainda precisa ser adaptado

- Os dois joysticks precisam de **suportes conforme a placa, altura do eixo e amplitude de inclinação reais**. As aberturas de Ø 24 mm não garantem compatibilidade com um módulo específico.
- Os botões e o direcional precisam de **retenção, retorno, curso e suporte dos contatos**. Os comandos coloridos são apenas uma referência de posição; não são exportados como peças funcionais.
- As janelas de ombro reservam espaço. Alavancas, pivôs, molas e suportes dos gatilhos ainda dependem das peças escolhidas.
- Os apoios internos usam uma furação genérica. Reposicione o vetor `placa` no SCAD para a sua PCB ou remova os apoios com `apoios_placa = false`.
- Meça a placa principal, bateria, conectores, cabos e eventuais motores para organizar o espaço interno.
- Os furos piloto não possuem rosca modelada. Diâmetros e comprimento dos parafusos devem ser ajustados ao sistema de fixação e ao material. O furo cego superior tem 10 mm de profundidade; não force um parafuso além do fundo.
- Não aumente ou reduza a escala do controle inteiro para ajustar um encaixe: isso também muda os outros furos e a espessura.

## Exportar pelo OpenSCAD

1. Abra `controle_parametrico.scad`.
2. Defina `peca = "superior"` ou `peca = "inferior"`.
3. Ajuste os parâmetros em milímetros.
4. Use F6 para renderizar e depois **File → Export → Export as STL**.
5. Repita para a outra metade.

`peca = "montagem"` e `"explodido"` servem para visualizar o conjunto. Evite exportar o conjunto ilustrativo como uma única peça.
`orientar_para_impressao = true` coloca a face externa da peça selecionada próxima ao plano de impressão. Confirme orientação, aderência e suportes no seu fatiador.

Documentação oficial: https://openscad.org/documentation.html

## Antes de imprimir

Faça primeiro uma amostra dos furos e do rebordo. Ajuste a folga à sua impressora e aos componentes.
Confira a prévia das camadas para assegurar que paredes, furos pequenos e apoios não foram eliminados pelo fatiador.
As bordas externas são arredondadas e podem exigir suportes ou outra orientação conforme o processo.
Monte os componentes a seco para verificar colisões e o curso dos comandos antes de fechar a carcaça.

## Verificação e precisão

As duas malhas OBJ padrão foram geradas com passo de amostragem de **1,15 mm**.
Cada metade tem um único componente conectado, orientação consistente, volume positivo e **zero arestas abertas ou não-manifold**.
O arredondamento dos vértices para salvar OBJ e STL não introduziu vértices coincidentes na configuração padrão.
O visualizador permite passo de 0,70 mm para uma malha mais detalhada. O passo não representa uma tolerância garantida.
Para controlar dimensões e curvas a partir dos parâmetros, prefira a fonte CAD e confira a renderização.

A sintaxe JavaScript foi verificada. A abertura automática do navegador e a execução local do OpenSCAD não puderam ser realizadas porque o ambiente de execução local retornou um erro de inicialização (`CryptUnprotectData`). Portanto, a aparência no navegador e a compilação SCAD ainda não foram verificadas aqui. Os relatórios de malha foram calculados diretamente sobre os modelos gerados.

