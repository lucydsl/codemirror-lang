import {parser} from '@lucy/lezer-lucy';
import {
  delimitedIndent,
  foldNodeProp,
  foldInside,
  indentNodeProp,
  LezerLanguage,
  LanguageSupport
} from '@codemirror/language';
import {styleTags, tags as t} from '@codemirror/highlight';
import {completeFromList, ifNotIn} from '@codemirror/autocomplete';

let parserWithMetadata = parser.configure({
  props: [
    styleTags({
      'initial final': t.modifier,
      // action and guard declare names; as calls they are functions, below.
      'state machine event input view ActionDeclaration/action GuardDeclaration/guard': t.definitionKeyword,
      'use': t.definitionKeyword,

      'Arrow ImmediateArrow': t.punctuation,
      Number: t.number,
      'Boolean/true Boolean/false': t.bool,
      'Null/null': t.null,
      // The one operator: !done, hidden={!running}.
      '"!"': t.logicOperator,
      LocalName: t.special(t.variableName),
      String: t.string,
      LineComment: t.lineComment,
      BlockComment: t.blockComment,
      '( )': t.paren,
      '{ }': t.brace,
      
      'invoke': t.keyword,
      'InlineAction/action InlineGuard/guard Delay/delay InlineAssign/assign InlineSpawn/spawn InlineSend/send InlineAppend/append InlineRemove/remove InlineClear/clear InlineTrim/trim InlineStop/stop Is/is Each/each OnEvent/on':
        t.function(t.variableName),
      Symbol: t.atom,
      TypeName: t.typeName,
      // The name of an input a spawn gives, and the key in event.data or context.key.
      PropertyName: t.propertyName,

      // A view's markup, highlighted as HTML, and the Lucy values in it:
      // {key}, {user.name}, {!running}, {is(js)}, {'text'} and {part(name)}, also in
      // a quoted value's text, class="cell {focus}", whose text is AttributeValue.
      TagName: t.tagName,
      // As @codemirror/lang-html 0.18 tags attributes.
      AttributeName: t.propertyName,
      // The on:, set: or ref: of an attribute that is Lucy's: on:click,
      // set:html, ref:editor.
      LucyPrefix: t.keyword,
      AttributeValue: t.string,
      TagMark: t.angleBracket,
      Text: t.content,
      HtmlComment: t.blockComment,
      'ViewValue/{ ViewValue/}': t.special(t.brace),
      'ViewValue/PropertyName ViewValue/MemberValue/VariableName ViewValue/Not/VariableName': t.special(t.variableName),
      'ViewValue/part': t.function(t.variableName)
    }),
    indentNodeProp.add({
      'StateBlock InvokeBlock MachineBlock TransitionBlock SpawnBlock UseGroup ViewBody': delimitedIndent({closing: "}"}),
    }),
    foldNodeProp.add({
      'StateBlock InvokeBlock MachineBlock TransitionBlock SpawnBlock UseGroup ViewBody': foldInside
    })
  ]
})

export const lucyLanguage = LezerLanguage.define({
  parser: parserWithMetadata,
  languageData: {
    closeBrackets: {brackets: ["(", "{", "'", '"']},
    commentTokens: {line: "//", block: {open: "/*", close: "*/"}}
  }
})

export const lucyCompletion = lucyLanguage.data.of({
  autocomplete: ifNotIn(["LineComment", "BlockComment", "String"], completeFromList([
    {label: "use", type: "keyword"},
    {label: "state", type: "keyword"},
    {label: 'machine', type: 'keyword'},
    {label: 'action', type: 'keyword'},
    {label: 'event', type: 'keyword'},
    {label: 'input', type: 'keyword'},
    {label: 'view', type: 'keyword'},
    {label: 'guard', type: 'function'},
    {label: 'delay', type: 'function'},
    {label: 'assign', type: 'function'},
    {label: 'spawn', type: 'function'},
    {label: 'send', type: 'function'},
    {label: 'append', type: 'function'},
    {label: 'remove', type: 'function'},
    {label: 'clear', type: 'function'},
    {label: 'trim', type: 'function'},
    {label: 'stop', type: 'function'},
    {label: 'is', type: 'function'},
    {label: 'each', type: 'function'},
    {label: 'item', type: 'variable'},
    {label: 'true', type: 'constant'},
    {label: 'false', type: 'constant'},
    {label: 'null', type: 'constant'},
    {label: 'invoke', type: 'function'},
    {label: 'on', type: 'function'},
    {label: 'initial', type: 'keyword'},
    {label: 'final', type: 'keyword'}
  ]))
});

export function lucy(): LanguageSupport {
  return new LanguageSupport(lucyLanguage, [lucyCompletion])
}