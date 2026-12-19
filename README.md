# ConectaMente 0.3.3 — implantação de teste
Modo local: use a prévia HTML independente distribuída separadamente. Este index.html usa Firebase. Dados fictícios apenas. Para testar administração, selecione Administradora, crie turma, atribua módulos e usuários, altere situação e troque de usuário. Permissões de turma e individuais são cumulativas; bloqueio global prevalece para não administradores.

## Firebase / GitHub Pages
1. Projeto conecta-mente-6b487 e configuração Web já inseridos em js/firebase-config.js.
2. Habilite Authentication > Google e autorize o domínio GitHub Pages (e localhost para testes).
3. Crie Cloud Firestore e publique `firestore.rules`. Não use modo de teste aberto.
4. Crie manualmente `settings/access` com `groups` (array vazio) e `globalModules` (array de strings: Hoje, Ideias, Projetos, Corpo, Telas, Alma, Jardim, Descobertas, Perfil).
5. Entre com Google; copie o UID no console Authentication. Crie manualmente `admins/{UID}` com campo `enabled: true`. Recarregue. O campo enabled booleano true concede administração; altere para false ou exclua para revogar.
6. Envie o conteúdo da pasta ao repositório e habilite Pages na raiz da branch escolhida. Não publique dados pessoais nem credenciais de conta de serviço.
7. Teste com duas contas: pendente, ativo, suspensão, turma, bloqueio global, tentativa de ler dados de outro UID. Recarregue após mudanças de permissão.

## Limites
Integração não testada em projeto Firebase real; regras precisam de testes no emulador antes de uso real. Dados por módulo em um documento (limite Firestore 1 MiB); sem sincronização em tempo real, edição concorrente, exclusão em nuvem ou migração automática. Histórico administrativo é gravado em lote com permissões, não é trilha imutável contra administradores privilegiados. Não usar com dados reais de menores até revisão de segurança e privacidade. A prévia independente usa armazenamento local, não autenticação real.

## Teste e publicação
Repositório oficial: conecta-mente. Domínio autorizado: anapaulacostacurta-ifpr.github.io (sem caminho). Para teste local, execute python -m http.server 8000 na pasta e autorize localhost. Não abra o index por file://. A configuração web é pública; a segurança depende das regras. O botão Sair cancela gravações ainda pendentes: aguarde a gravação antes de sair.

## Atualização 0.3.3
Repositório oficial: conecta-mente. Substitua os arquivos do pacote na raiz, publique novamente as regras firestore.rules no console Firebase e recarregue com Ctrl+F5. Não é necessário criar coleções manualmente. Fotos opcionais são comprimidas em JPEG no navegador e gravadas em documentos separados em userData/{uid}/photos, uma por categoria e data; não usa Firebase Storage. Use Ver foto salva para recuperar e Remover foto para excluir. O seletor de data atende Hoje, Corpo, Telas e Alma; ideias e projetos continuam independentes da data. O painel administrativo lista a própria conta e explica quando não existem outros cadastros. Não foram executados testes em navegador ou emulador Firebase nesta versão. Use apenas dados fictícios. Limites anteriores de sincronização e tamanho dos documentos de registros continuam aplicáveis.
