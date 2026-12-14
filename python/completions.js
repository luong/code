'use strict';
// Common call forms, not a type checker. Works before the Python runtime loads.
window.enablePythonBuiltins = monaco => {
  const definitions = [
    ['abs','x','abs(x)','Giá trị tuyệt đối.'],
    ['aiter','async_iterable','aiter(async_iterable)','Tạo iterator bất đồng bộ.'],
    ['all','iterable','all(iterable)','Kiểm tra mọi phần tử đều đúng.'],
    ['anext','async_iterator','anext(async_iterator, default)','Lấy phần tử bất đồng bộ kế tiếp.'],
    ['any','iterable','any(iterable)','Kiểm tra có phần tử đúng.'],
    ['ascii','object','ascii(object)','Biểu diễn với ký tự ASCII.'],
    ['bin','x','bin(x)','Đổi số nguyên sang nhị phân.'],
    ['bool','','bool(object=False)','Chuyển thành True hoặc False.'],
    ['breakpoint','','breakpoint(*args, **kwargs)','Gọi trình gỡ lỗi nếu được hỗ trợ.'],
    ['bytearray','','bytearray(source=b\'\')','Tạo dãy byte có thể sửa.'],
    ['bytes','','bytes(source=b\'\')','Tạo dãy byte bất biến.'],
    ['callable','object','callable(object)','Kiểm tra đối tượng gọi được.'],
    ['chr','i','chr(i)','Lấy ký tự từ mã Unicode.'],
    ['classmethod','function','classmethod(function)','Tạo phương thức của lớp.'],
    ['compile','source, filename, mode','compile(source, filename, mode)','Biên dịch mã Python.'],
    ['complex','','complex(real=0, imag=0)','Tạo số phức.'],
    ['delattr','object, name','delattr(object, name)','Xoá thuộc tính.'],
    ['dict','','dict(...)','Tạo từ điển.'],
    ['dir','','dir(object)','Liệt kê tên thuộc tính.'],
    ['divmod','a, b','divmod(a, b)','Trả thương nguyên và số dư.'],
    ['enumerate','iterable','enumerate(iterable, start=0)','Duyệt kèm chỉ số.'],
    ['eval','expression','eval(expression, globals=None, locals=None)','Tính một biểu thức Python.'],
    ['exec','source','exec(source, globals=None, locals=None)','Thực thi mã Python.'],
    ['filter','function, iterable','filter(function, iterable)','Lọc phần tử theo điều kiện.'],
    ['float','','float(x=0.0)','Chuyển sang số thực.'],
    ['format','value','format(value, format_spec=\'\')','Định dạng một giá trị.'],
    ['frozenset','','frozenset(iterable=())','Tạo tập hợp bất biến.'],
    ['getattr','object, name','getattr(object, name, default)','Đọc thuộc tính theo tên.'],
    ['globals','','globals()','Lấy namespace toàn cục.'],
    ['hasattr','object, name','hasattr(object, name)','Kiểm tra thuộc tính tồn tại.'],
    ['hash','object','hash(object)','Lấy giá trị băm.'],
    ['help','','help(object)','Xem trợ giúp.'],
    ['hex','x','hex(x)','Đổi số nguyên sang hệ 16.'],
    ['id','object','id(object)','Lấy định danh đối tượng.'],
    ['input','','input(prompt=\'\')','Đọc một dòng từ console.'],
    ['int','','int(x=0) / int(string, base=10)','Chuyển sang số nguyên.'],
    ['isinstance','object, classinfo','isinstance(object, classinfo)','Kiểm tra kiểu đối tượng.'],
    ['issubclass','class_, classinfo','issubclass(class_, classinfo)','Kiểm tra quan hệ lớp con.'],
    ['iter','iterable','iter(iterable) / iter(callable, sentinel)','Tạo iterator.'],
    ['len','obj','len(obj)','Đếm số phần tử.'],
    ['list','','list(iterable=())','Tạo danh sách.'],
    ['locals','','locals()','Lấy namespace hiện tại.'],
    ['map','function, iterable','map(function, iterable, *iterables)','Áp dụng hàm lên phần tử.'],
    ['max','iterable','max(iterable, key=None) / max(a, b, ...)','Tìm giá trị lớn nhất.'],
    ['memoryview','object','memoryview(object)','Tạo góc nhìn bộ nhớ.'],
    ['min','iterable','min(iterable, key=None) / min(a, b, ...)','Tìm giá trị nhỏ nhất.'],
    ['next','iterator','next(iterator, default)','Lấy phần tử kế tiếp.'],
    ['object','','object()','Tạo đối tượng cơ sở.'],
    ['oct','x','oct(x)','Đổi số nguyên sang hệ 8.'],
    ['open','"filename", "r"','open(file, mode=\'r\', encoding=None)','Mở file trong filesystem Python.'],
    ['ord','character','ord(character)','Lấy mã Unicode của ký tự.'],
    ['pow','base, exp','pow(base, exp, mod=None)','Tính luỹ thừa.'],
    ['print','','print(*objects, sep=\' \', end=\'\\n\', file=None, flush=False)','In giá trị ra output.'],
    ['property','fget','property(fget=None, fset=None, fdel=None, doc=None)','Tạo thuộc tính có getter/setter.'],
    ['range','stop','range(stop) / range(start, stop, step=1)','Tạo dãy số nguyên.'],
    ['repr','object','repr(object)','Lấy biểu diễn của đối tượng.'],
    ['reversed','sequence','reversed(sequence)','Duyệt theo thứ tự ngược.'],
    ['round','number','round(number, ndigits=None)','Làm tròn số.'],
    ['set','','set(iterable=())','Tạo tập hợp.'],
    ['setattr','object, name, value','setattr(object, name, value)','Gán thuộc tính theo tên.'],
    ['slice','stop','slice(stop) / slice(start, stop, step=None)','Tạo mô tả lát cắt.'],
    ['sorted','iterable','sorted(iterable, key=None, reverse=False)','Trả danh sách đã sắp xếp.'],
    ['staticmethod','function','staticmethod(function)','Tạo phương thức tĩnh.'],
    ['str','','str(object=\'\')','Chuyển sang chuỗi.'],
    ['sum','iterable','sum(iterable, start=0)','Cộng các phần tử.'],
    ['super','','super() / super(type, object_or_type)','Truy cập hành vi lớp cha.'],
    ['tuple','','tuple(iterable=())','Tạo tuple.'],
    ['type','object','type(object) / type(name, bases, dict)','Lấy kiểu hoặc tạo lớp.'],
    ['vars','','vars(object)','Đọc từ điển thuộc tính.'],
    ['zip','iterables','zip(*iterables, strict=False)','Ghép các iterable theo vị trí.'],
    ['__import__','name','__import__(name, globals=None, locals=None, fromlist=(), level=0)','Import module bằng tên.']
  ];
  const catalog = definitions.map(([name,args,signature,description])=>({name,signature,description,
    snippet:name+'('+(args ? args.split(', ').map((arg,index)=>'${'+(index+1)+':'+arg+'}').join(', ') : '${1:}')+')$0'
  }));
  function context(model,position) {
    const word=model.getWordUntilPosition(position), prefix=model.getValueInRange(new monaco.Range(1,1,position.lineNumber,position.column));
    const line=model.getLineContent(position.lineNumber), before=line.slice(0,word.startColumn-1);
    if (/\.\s*$/.test(before) || /^\s*(?:from|import)\b/.test(line) || /\b(?:def|class)\s+$/.test(before)) return null;
    const tokens=monaco.editor.tokenize(prefix,'python').at(-1)||[], last=tokens.at(-1)?.type || '';
    if (/string|comment/.test(last)) return null;
    const full=model.getWordAtPosition(position);
    return {word,range:new monaco.Range(position.lineNumber,full?.startColumn || word.startColumn,position.lineNumber,full?.endColumn || word.endColumn),hasParen:/^\s*\(/.test(line.slice((full?.endColumn ?? position.column)-1))};
  }
  const completion=monaco.languages.registerCompletionItemProvider('python',{
    provideCompletionItems(model,position) {
      const location=context(model,position);if(!location)return {suggestions:[]};
      return {suggestions:catalog.map(item=>({label:item.name,kind:monaco.languages.CompletionItemKind.Function,
        detail:item.signature,documentation:{value:item.description+'\n\n[Python documentation](https://docs.python.org/3.12/library/functions.html#'+item.name+')'},
        insertText:location.hasParen?item.name:item.snippet,
        insertTextRules:location.hasParen?undefined:monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
        range:location.range,sortText:'0_'+item.name
      }))};
    }
  });
  const hover=monaco.languages.registerHoverProvider('python',{
    provideHover(model,position) {
      const location=context(model,position),word=model.getWordAtPosition(position);if(!location||!word)return null;
      const item=catalog.find(item=>item.name===word.word);if(!item)return null;
      return {range:location.range,contents:[{value:'```python\n'+item.signature+'\n```'},{value:item.description}]};
    }
  });
  return {dispose(){completion.dispose();hover.dispose();}};
};
