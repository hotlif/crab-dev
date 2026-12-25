// 同一工号始终对应同一份人事档案，翻页时可直接按索引生成。
export function employeeAt(index: number) {
    const teams = [
        ['研发中心', '前端工程师', '杭州'], ['供应链', '采购专员', '苏州'],
        ['客户服务', '客户经理', '成都'], ['财务部', '总账会计', '上海'],
        ['质量部', '测试工程师', '杭州'], ['物流部', '调度专员', '南京'],
    ];
    const [department, jobTitle, city] = teams[(index * 5 + Math.floor(index / 17)) % teams.length];
    const years = (index * 7) % 13;
    const last = '王李陈张杨赵吴何周孙林顾宋徐刘郑许钱沈陆';
    const first = ['欣怡', '明哲', '晓彤', '航', '子涵', '雨晴', '宁', '博文', '思远', '静', '天宇', '晨曦', '凯'];
    return {
        id: String(index + 1),
        dataRef: {
            employeeNo: 'EMP-' + String(index + 1).padStart(6, '0'),
            name: last[index % last.length] + first[(index * 3) % first.length],
            department, jobTitle, city,
            age: 22 + years + index % 11,
            salary: 8500 + years * 1200 + (index * 31 % 43) * 100,
            hireDate: new Date(Date.UTC(2025 - years, index % 12, index % 28 + 1)).toISOString().slice(0, 10),
        },
    };
}
