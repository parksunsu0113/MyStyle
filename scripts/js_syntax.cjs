'use strict';
// The only loaded module is this repository's pinned, trusted TypeScript parser.
// Team sources arrive as JSON data on stdin. No team config, imports or code run.
const fs = require('node:fs');
const toolingRequire = require('node:module').createRequire(require.resolve('./tooling/package.json'));
const ts = toolingRequire('typescript');
if (process.argv.includes('--probe')) {
  process.stdout.write(JSON.stringify({version:ts.version,mode:'syntax-only-no-resolve'}));
  process.exit(0);
}
const input = fs.readFileSync(0,'utf8');
if (Buffer.byteLength(input)>10*1024*1024) throw Error('Parser input limit');
if(process.argv.includes('--jsonc')){
  const payload=JSON.parse(input);
  const parsed=ts.parseConfigFileTextToJson('lock.jsonc',payload.source);
  process.stdout.write(JSON.stringify({version:ts.version,data:parsed.config,error:parsed.error?{code:parsed.error.code}:null}),()=>process.exit(0));
  return;
}
const files=JSON.parse(input);
const sources=new Map(files.map(f=>[f.path,ts.createSourceFile(f.path,f.source,ts.ScriptTarget.Latest,true,ts.getScriptKindFromFileName(f.path))]));
const options={allowJs:true,checkJs:false,noResolve:true,noLib:true,noEmit:true,target:ts.ScriptTarget.Latest,jsx:ts.JsxEmit.Preserve};
const host={getSourceFile:n=>sources.get(n),getDefaultLibFileName:()=>'',writeFile:()=>{},getCurrentDirectory:()=>'',getDirectories:()=>[],
  fileExists:n=>sources.has(n),readFile:n=>sources.get(n)?.text,getCanonicalFileName:n=>n,useCaseSensitiveFileNames:()=>true,getNewLine:()=> '\n'};
const program=ts.createProgram([...sources.keys()],options,host);
const result={version:ts.version,builtin_modules:require('node:module').builtinModules,files:{}};
for(const [name,source]of sources){
  const diagnostics=program.getSyntacticDiagnostics(source).map(d=>{
    const pos=source.getLineAndCharacterOfPosition(d.start||0);
    // No diagnostic message includes source snippets or potential secret values.
    return{code:d.code,line:pos.line+1,column:pos.character+1,message:'Syntax diagnostic TS'+d.code};
  });
  const imports=[],security=[];
  function securityItem(node,type){security.push({type,line:source.getLineAndCharacterOfPosition(node.getStart(source)).line+1});}
  function visit(node){
    if((ts.isImportDeclaration(node)||ts.isExportDeclaration(node))&&node.moduleSpecifier&&ts.isStringLiteralLike(node.moduleSpecifier)){
      imports.push({specifier:node.moduleSpecifier.text,line:source.getLineAndCharacterOfPosition(node.getStart(source)).line+1});
    }
    if(ts.isCallExpression(node)&&(node.expression.kind===ts.SyntaxKind.ImportKeyword||(ts.isIdentifier(node.expression)&&node.expression.text==='require'))&&node.arguments.length&&ts.isStringLiteralLike(node.arguments[0])){
      imports.push({specifier:node.arguments[0].text,line:source.getLineAndCharacterOfPosition(node.getStart(source)).line+1});
    }
    if((ts.isCallExpression(node)||ts.isNewExpression(node))&&ts.isIdentifier(node.expression)&&['eval','Function'].includes(node.expression.text))securityItem(node,'dynamic-execution');
    if(ts.isVariableDeclaration(node)&&ts.isIdentifier(node.name)&&/(?:password|api_key|access_token|secret)$/i.test(node.name.text)&&node.initializer&&ts.isStringLiteralLike(node.initializer)&&node.initializer.text.length>=8&&!/example|placeholder|dummy|redacted/i.test(node.initializer.text))securityItem(node,'hardcoded-credential');
    if(ts.isPropertyAssignment(node)&&node.name.getText(source)==='rejectUnauthorized'&&node.initializer.kind===ts.SyntaxKind.FalseKeyword)securityItem(node,'tls-verification-disabled');
    ts.forEachChild(node,visit);
  }
  visit(source);
  result.files[name]={diagnostics,imports,security};
}
process.stdout.write(JSON.stringify(result));
