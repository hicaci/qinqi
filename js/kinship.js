const KinshipEngine = (function() {
    const GENDER = { MALE: 'male', FEMALE: 'female' };

    const relations = {
        '爸爸': { gender: GENDER.MALE, gen: 1, type: 'parent' },
        '妈妈': { gender: GENDER.FEMALE, gen: 1, type: 'parent' },
        '哥哥': { gender: GENDER.MALE, gen: 0, type: 'sibling', older: true },
        '姐姐': { gender: GENDER.FEMALE, gen: 0, type: 'sibling', older: true },
        '弟弟': { gender: GENDER.MALE, gen: 0, type: 'sibling', older: false },
        '妹妹': { gender: GENDER.FEMALE, gen: 0, type: 'sibling', older: false },
        '儿子': { gender: GENDER.MALE, gen: -1, type: 'child' },
        '女儿': { gender: GENDER.FEMALE, gen: -1, type: 'child' },
        '丈夫': { gender: GENDER.MALE, gen: 0, type: 'spouse' },
        '妻子': { gender: GENDER.FEMALE, gen: 0, type: 'spouse' }
    };

    function calculateKinship(chain) {
        if (!chain || chain.length === 0) {
            return { title: '我', description: '自己', level: 0 };
        }

        let state = {
            generation: 0,
            gender: null,
            isMaternal: false,
            isDaughterLine: false,
            path: [],
            lastType: null,
            lastGender: null,
            lastOlder: null,
            siblingAncestor: null,
            childFromSiblingAncestor: null,
            grandchildFromSiblingAncestor: null,
            isTangBiaoSibling: false,
            spouseOf: null
        };

        for (let i = 0; i < chain.length; i++) {
            const r = chain[i];
            const info = relations[r];
            if (!info) continue;

            if (i === 0) {
                state.isMaternal = r === '妈妈';
                state.isDaughterLine = r === '女儿';
            }

            if (info.type === 'sibling') {
                if (state.lastType === 'parent') {
                    state.isTangBiaoSibling = true;
                }
                state.siblingAncestor = info.gender;
                state.childFromSiblingAncestor = null;
                state.grandchildFromSiblingAncestor = null;
            }

            if (info.type === 'child') {
                if (state.lastType === 'sibling') {
                    state.childFromSiblingAncestor = state.lastGender;
                    state.grandchildFromSiblingAncestor = null;
                } else if (state.lastType === 'child') {
                    if (state.childFromSiblingAncestor !== null) {
                        state.grandchildFromSiblingAncestor = state.childFromSiblingAncestor;
                    } else if (state.siblingAncestor !== null) {
                        state.childFromSiblingAncestor = state.siblingAncestor;
                        state.grandchildFromSiblingAncestor = null;
                    }
                } else if (state.lastType === 'parent') {
                    state.siblingAncestor = info.gender;
                    state.childFromSiblingAncestor = null;
                    state.grandchildFromSiblingAncestor = null;
                }
            }

            if (info.type === 'spouse') {
                state.spouseOf = { type: state.lastType, gender: state.lastGender, older: state.lastOlder };
            }

            state.generation += info.gen;
            state.gender = info.gender;
            state.lastType = info.type;
            state.lastGender = info.gender;
            state.lastOlder = info.older;
            state.path.push({ type: info.type, gender: info.gender, older: info.older, name: r });
        }

        return determineTitle(state, chain);
    }

    function determineTitle(state, chain) {
        const gen = state.generation;
        const gender = state.gender;
        const level = Math.min(chain.length, 6);

        if (state.spouseOf) {
            return getSpouseTitle(state, chain, level);
        }

        if (gen > 0) return getAscendantTitle(state, chain, level);
        if (gen === 0) return getPeerTitle(state, chain, level);
        if (gen < 0) return getDescendantTitle(state, chain, level);

        return { title: '亲戚', description: '亲戚关系', level };
    }

    function getSpouseTitle(state, chain, level) {
        const spouseOf = state.spouseOf;
        const gender = state.gender;

        if (spouseOf.type === 'parent') {
            return {
                title: gender === GENDER.MALE ? '爸爸' : '妈妈',
                description: '父母',
                level: 1
            };
        }

        if (spouseOf.type === 'sibling') {
            if (spouseOf.gender === GENDER.MALE) {
                return { title: spouseOf.older ? '嫂子' : '弟媳', description: '兄弟的妻子', level };
            } else {
                return { title: spouseOf.older ? '姐夫' : '妹夫', description: '姐妹的丈夫', level };
            }
        }

        if (spouseOf.type === 'child') {
            return { title: gender === GENDER.MALE ? '女婿' : '儿媳', description: '子女的配偶', level };
        }

        return { title: gender === GENDER.MALE ? '丈夫' : '妻子', description: '配偶', level };
    }

    function getPeerTitle(state, chain, level) {
        const gender = state.gender;
        const path = state.path;

        if (chain.length === 1) {
            return { title: gender === GENDER.MALE ? '兄弟' : '姐妹', description: '兄弟姐妹', level: 1 };
        }

        const lastTwo = path.slice(-2);
        if (lastTwo.length === 2) {
            const [first, second] = lastTwo;
            if (first.type === 'parent' && second.type === 'child') {
                return { title: gender === GENDER.MALE ? '兄弟' : '姐妹', description: '兄弟姐妹', level: 1 };
            }
        }

        const hasMaleParentBranch = path.some((p, i) => {
            if (p.type !== 'parent') return false;
            const next = path[i + 1];
            return next && next.type === 'sibling' && next.gender === GENDER.MALE;
        });

        const isTang = state.isMaternal === false && hasMaleParentBranch;
        const prefix = isTang ? '堂' : '表';

        return { title: gender === GENDER.MALE ? prefix + '兄弟' : prefix + '姐妹', description: prefix + '兄弟姐妹', level };
    }

    function getDescendantTitle(state, chain, level) {
        const gen = Math.abs(state.generation);
        const gender = state.gender;
        const path = state.path;

        if (gen === 1 && state.childFromSiblingAncestor !== null) {
            if (state.isTangBiaoSibling) {
                const hasMaleParentBranch = path.some((p, i) => {
                    if (p.type !== 'parent') return false;
                    const next = path[i + 1];
                    return next && next.type === 'sibling' && next.gender === GENDER.MALE;
                });
                const isTang = !state.isMaternal && hasMaleParentBranch;
                const prefix = isTang ? '堂' : '表';
                return { title: gender === GENDER.MALE ? prefix + '侄子' : prefix + '侄女', description: prefix + '亲晚辈', level };
            }
            if (state.childFromSiblingAncestor === GENDER.MALE) {
                return { title: gender === GENDER.MALE ? '侄子' : '侄女', description: '兄弟的子女', level };
            } else {
                return { title: gender === GENDER.MALE ? '外甥' : '外甥女', description: '姐妹的子女', level };
            }
        }

        if (gen === 2 && state.grandchildFromSiblingAncestor !== null) {
            if (state.grandchildFromSiblingAncestor === GENDER.MALE) {
                return { title: gender === GENDER.MALE ? '侄孙' : '侄孙女', description: '兄弟的孙辈', level };
            } else {
                return { title: gender === GENDER.MALE ? '外甥孙' : '外甥孙女', description: '姐妹的孙辈', level };
            }
        }

        if (gen === 1 && path.length >= 2) {
            const lastTwo = path.slice(-2);
            if (lastTwo[0].type === 'parent' && lastTwo[1].type === 'child') {
                return { title: gender === GENDER.MALE ? '儿子' : '女儿', description: '子女', level: 1 };
            }
        }

        if (gen === 2) {
            const prev = path[path.length - 2];

            if (prev && prev.type === 'child' && state.grandchildFromSiblingAncestor === null) {
                const isWai = prev.gender === GENDER.FEMALE || state.isDaughterLine;
                if (isWai) {
                    return { title: gender === GENDER.MALE ? '外孙' : '外孙女', description: '女儿的子女', level };
                } else {
                    return { title: gender === GENDER.MALE ? '孙子' : '孙女', description: '儿子的子女', level };
                }
            }

            const hasMaleParentBranch = path.some((p, i) => {
                if (p.type !== 'parent') return false;
                const next = path[i + 1];
                return next && next.type === 'sibling' && next.gender === GENDER.MALE;
            });

            const isTang = !state.isMaternal && hasMaleParentBranch;
            const prefix = isTang ? '堂' : '表';
            return { title: gender === GENDER.MALE ? prefix + '侄孙' : prefix + '侄孙女', description: prefix + '亲孙辈', level };
        }

        if (gen >= 3 && path.length > gen) {
            const hasMaleParentBranch = path.some((p, i) => {
                if (p.type !== 'parent') return false;
                const next = path[i + 1];
                return next && next.type === 'sibling' && next.gender === GENDER.MALE;
            });

            const isTang = !state.isMaternal && hasMaleParentBranch;
            const prefix = isTang ? '堂' : '表';

            const nephewTitles = {
                3: { male: prefix + '侄曾孙', female: prefix + '侄曾孙女' },
                4: { male: prefix + '侄玄孙', female: prefix + '侄玄孙女' },
                5: { male: prefix + '侄来孙', female: prefix + '侄来孙女' },
                6: { male: prefix + '侄晜孙', female: prefix + '侄晜孙女' }
            };

            const titles = nephewTitles[gen] || nephewTitles[6];
            return { title: gender === GENDER.MALE ? titles.male : titles.female, description: prefix + '亲晚辈', level };
        }

        const descTitles = {
            1: { male: '儿子', female: '女儿' },
            2: { male: '孙子', female: '孙女', waiMale: '外孙', waiFemale: '外孙女' },
            3: { male: '曾孙', female: '曾孙女', waiMale: '外曾孙', waiFemale: '外曾孙女' },
            4: { male: '玄孙', female: '玄孙女', waiMale: '外玄孙', waiFemale: '外玄孙女' },
            5: { male: '来孙', female: '来孙女', waiMale: '外来孙', waiFemale: '外来孙女' },
            6: { male: '晜孙', female: '晜孙女', waiMale: '外晜孙', waiFemale: '外晜孙女' }
        };

        const titles = descTitles[gen] || descTitles[6];
        if (state.isDaughterLine && gen >= 2) {
            return { title: gender === GENDER.MALE ? titles.waiMale : titles.waiFemale, description: '外系晚辈', level };
        }
        return { title: gender === GENDER.MALE ? titles.male : titles.female, description: '晚辈', level };
    }

    function getAscendantTitle(state, chain, level) {
        const gen = state.generation;
        const gender = state.gender;

        const ascTitles = {
            1: { male: '爸爸', female: '妈妈' },
            2: { male: '爷爷', female: '奶奶', waiMale: '外公', waiFemale: '外婆' },
            3: { male: '曾祖父', female: '曾祖母', waiMale: '外曾祖父', waiFemale: '外曾祖母' },
            4: { male: '高祖父', female: '高祖母', waiMale: '外高祖父', waiFemale: '外高祖母' },
            5: { male: '天祖父', female: '天祖母', waiMale: '外天祖父', waiFemale: '外天祖母' },
            6: { male: '烈祖父', female: '烈祖母', waiMale: '外烈祖父', waiFemale: '外烈祖母' }
        };

        if (chain.length === gen) {
            const titles = ascTitles[gen] || ascTitles[6];
            if (state.isMaternal && gen >= 2) {
                return { title: gender === GENDER.MALE ? titles.waiMale : titles.waiFemale, description: '外系长辈', level };
            }
            return { title: gender === GENDER.MALE ? titles.male : titles.female, description: '长辈', level };
        }

        if (gen === 1) {
            if (state.isMaternal) {
                return { title: gender === GENDER.MALE ? '舅舅' : '阿姨', description: '母亲的兄弟姐妹', level };
            }
            return { title: gender === GENDER.MALE ? '伯伯' : '姑姑', description: '父亲的兄弟姐妹', level };
        }

        if (gen === 2) {
            const last = chain[chain.length - 1];
            const prev = chain[chain.length - 2];

            if (prev === '爸爸') {
                if (last === '爸爸') return { title: '爷爷', description: '父亲的父亲', level };
                if (last === '妈妈') return { title: '奶奶', description: '父亲的母亲', level };
                if (last === '哥哥') return { title: '伯祖父', description: '爷爷的哥哥', level };
                if (last === '弟弟') return { title: '叔祖父', description: '爷爷的弟弟', level };
                if (last === '姐姐' || last === '妹妹') return { title: '姑外婆', description: '爷爷的姐妹', level };
            }
            if (prev === '妈妈') {
                if (last === '爸爸') return { title: '外公', description: '母亲的父亲', level };
                if (last === '妈妈') return { title: '外婆', description: '母亲的母亲', level };
                if (last === '哥哥' || last === '弟弟') return { title: '舅外公', description: '外婆的兄弟', level };
                if (last === '姐姐' || last === '妹妹') return { title: '姨外婆', description: '外婆的姐妹', level };
            }

            if (state.isMaternal) {
                return { title: gender === GENDER.MALE ? '舅外公' : '姨外婆', description: '外祖父母的兄弟姐妹', level };
            }
            return { title: gender === GENDER.MALE ? '伯祖父' : '姑外婆', description: '祖父母的兄弟姐妹', level };
        }

        if (gen >= 3) {
            const last = chain[chain.length - 1];
            const prefixes = { 3: '曾', 4: '高', 5: '天', 6: '烈' };
            const prefix = prefixes[gen] || '远';

            if (last === '哥哥') return { title: prefix + '伯祖父', description: prefix + '祖辈兄长', level };
            if (last === '弟弟') return { title: prefix + '叔祖父', description: prefix + '祖辈弟弟', level };

            const titles = ascTitles[gen] || ascTitles[6];
            if (state.isMaternal) {
                return { title: gender === GENDER.MALE ? titles.waiMale : titles.waiFemale, description: '外系长辈', level };
            }
            return { title: gender === GENDER.MALE ? titles.male : titles.female, description: '长辈', level };
        }

        return { title: '长辈', description: '亲戚长辈', level };
    }

    function getAvailableRelations() {
        return [
            { name: '爸爸', label: '爸爸', icon: '👨' },
            { name: '妈妈', label: '妈妈', icon: '👩' },
            { name: '哥哥', label: '哥哥', icon: '👦' },
            { name: '姐姐', label: '姐姐', icon: '👧' },
            { name: '弟弟', label: '弟弟', icon: '👦' },
            { name: '妹妹', label: '妹妹', icon: '👧' },
            { name: '儿子', label: '儿子', icon: '👶' },
            { name: '女儿', label: '女儿', icon: '👶' },
            { name: '丈夫', label: '丈夫', icon: '👨' },
            { name: '妻子', label: '妻子', icon: '👩' }
        ];
    }

    return {
        calculate: calculateKinship,
        getAvailableRelations: getAvailableRelations
    };
})();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = KinshipEngine;
}
