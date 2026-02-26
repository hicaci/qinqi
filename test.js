const KinshipEngine = require('./js/kinship.js');

const testCases = [
    { chain: '爸爸', expected: '爸爸' },
    { chain: '妈妈', expected: '妈妈' },
    { chain: '哥哥', expected: '兄弟' },
    { chain: '姐姐', expected: '姐妹' },
    { chain: '弟弟', expected: '兄弟' },
    { chain: '妹妹', expected: '姐妹' },
    { chain: '儿子', expected: '儿子' },
    { chain: '女儿', expected: '女儿' },
    
    { chain: '爸爸的哥哥', expected: '伯伯' },
    { chain: '爸爸的姐姐', expected: '姑姑' },
    { chain: '妈妈的哥哥', expected: '舅舅' },
    { chain: '妈妈的姐姐', expected: '阿姨' },
    { chain: '爸爸的爸爸', expected: '爷爷' },
    { chain: '妈妈的妈妈', expected: '外婆' },
    { chain: '爸爸的儿子', expected: '兄弟' },
    { chain: '爸爸的女儿', expected: '姐妹' },
    { chain: '妈妈的儿子', expected: '兄弟' },
    { chain: '妈妈的女儿', expected: '姐妹' },
    { chain: '爸爸的妻子', expected: '妈妈' },
    { chain: '妈妈的丈夫', expected: '爸爸' },
    { chain: '哥哥的妻子', expected: '嫂子' },
    { chain: '弟弟的妻子', expected: '弟媳' },
    { chain: '姐姐的丈夫', expected: '姐夫' },
    { chain: '妹妹的丈夫', expected: '妹夫' },
    { chain: '哥哥的儿子', expected: '侄子' },
    { chain: '哥哥的女儿', expected: '侄女' },
    { chain: '姐姐的儿子', expected: '外甥' },
    { chain: '姐姐的女儿', expected: '外甥女' },
    { chain: '儿子的儿子', expected: '孙子' },
    { chain: '女儿的儿子', expected: '外孙' },
    
    { chain: '妈妈的儿子', expected: '兄弟' },
    { chain: '妈妈的儿子的女儿', expected: '侄女' },
    { chain: '妈妈的儿子的儿子', expected: '侄子' },
    { chain: '爸爸的女儿的儿子', expected: '外甥' },
    { chain: '爸爸的女儿的女儿', expected: '外甥女' },
    { chain: '妈妈的女儿的儿子', expected: '外甥' },
    
    { chain: '爸爸的哥哥的儿子', expected: '堂兄弟' },
    { chain: '爸爸的姐姐的女儿', expected: '表姐妹' },
    { chain: '妈妈的哥哥的儿子', expected: '表兄弟' },
    { chain: '爸爸的爸爸的爸爸', expected: '曾祖父' },
    { chain: '妈妈的妈妈的妈妈', expected: '外曾祖母' },
    { chain: '爸爸的爸爸的哥哥', expected: '伯祖父' },
    { chain: '爸爸的爸爸的弟弟', expected: '叔祖父' },
    { chain: '儿子的儿子的儿子', expected: '曾孙' },
    { chain: '女儿的女儿的女儿', expected: '外曾孙女' },
    { chain: '哥哥的儿子的儿子', expected: '侄孙' },
    { chain: '姐姐的女儿的女儿', expected: '外甥孙女' },
    
    { chain: '爸爸的爸爸的爸爸的爸爸', expected: '高祖父' },
    { chain: '妈妈的妈妈的妈妈的妈妈', expected: '外高祖母' },
    { chain: '儿子的儿子的儿子的儿子', expected: '玄孙' },
    { chain: '爸爸的哥哥的儿子的儿子', expected: '堂侄子' },
    { chain: '妈妈的弟弟的女儿的儿子', expected: '表侄子' },
    
    { chain: '爸爸的爸爸的爸爸的爸爸的爸爸', expected: '天祖父' },
    { chain: '儿子的儿子的儿子的儿子的儿子', expected: '来孙' },
    
    { chain: '爸爸的爸爸的爸爸的爸爸的爸爸的爸爸', expected: '烈祖父' },
    { chain: '儿子的儿子的儿子的儿子的儿子的儿子', expected: '晜孙' },
];

let passed = 0;
let failed = 0;

console.log('========================================');
console.log('亲戚关系称呼计算器 - 测试报告');
console.log('========================================\n');

testCases.forEach((test, index) => {
    const chain = test.chain.split('的');
    const result = KinshipEngine.calculate(chain);
    const isPass = result.title === test.expected;
    
    if (isPass) {
        passed++;
        console.log(`✓ [${index + 1}] ${test.chain} → ${result.title}`);
    } else {
        failed++;
        console.log(`✗ [${index + 1}] ${test.chain} → 期望: ${test.expected}, 实际: ${result.title}`);
    }
});

console.log('\n========================================');
console.log(`测试结果: 通过 ${passed}/${testCases.length}, 失败 ${failed}/${testCases.length}`);
console.log('========================================');

if (failed > 0) {
    process.exit(1);
}
