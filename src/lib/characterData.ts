/**
 * LISA Character Data Module
 * Contains all 12 characters across 4 tribes with their assets and profiles
 */

export type TribeId = 'beamjoy' | 'corefire' | 'mindora' | 'tharok';

export interface Tribe {
    id: TribeId;
    name: string;
    nameVi: string;
    description: string;
    color: string;
    gradient: string;
    bgImage: string;
    icon: string;
}

export interface Character {
    id: string;
    name: string;
    tribe: TribeId;
    species: string;
    speciesVi: string;
    age: number | string;
    personality: string;
    personalityVi: string;
    description: string;
    descriptionVi: string;
    images: {
        lv1: string;
        lv2: string;
        lv3: string;
    };
    animation: string;
    color: string;
}

// Tribe definitions
export const tribes: Tribe[] = [
    {
        id: 'beamjoy',
        name: 'Beamjoy',
        nameVi: 'Beamjoy',
        description: 'The realm of light, nature, and positive energy. Home to fairy spirits and nature guardians.',
        color: '#22c55e',
        gradient: 'linear-gradient(135deg, #22c55e 0%, #a3e635 100%)',
        bgImage: '/assets/backgrounds/beamjoy.png',
        icon: '🌸'
    },
    {
        id: 'corefire',
        name: 'Corefire',
        nameVi: 'Corefire',
        description: 'The domain of flames, power, and transformation. Home to mythical creatures and warriors.',
        color: '#ef4444',
        gradient: 'linear-gradient(135deg, #ef4444 0%, #f97316 100%)',
        bgImage: '/assets/backgrounds/corefire.jpg',
        icon: '🔥'
    },
    {
        id: 'mindora',
        name: 'Mindora',
        nameVi: 'Mindora',
        description: 'The realm of mystery, magic, and illusion. Home to psychic beings and enchanters.',
        color: '#a855f7',
        gradient: 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)',
        bgImage: '/assets/backgrounds/mindora.png',
        icon: '🔮'
    },
    {
        id: 'tharok',
        name: 'Tharok',
        nameVi: 'Tharok',
        description: 'The kingdom of strength, wisdom, and leadership. Home to mighty rulers and strategists.',
        color: '#3b82f6',
        gradient: 'linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)',
        bgImage: '/assets/backgrounds/tharok_1.jpg',
        icon: '⚡'
    }
];

// Character definitions
export const characters: Character[] = [
    // BEAMJOY TRIBE
    {
        id: 'flora',
        name: 'Flora',
        tribe: 'beamjoy',
        species: 'Fairy Spirit',
        speciesVi: 'Tinh linh',
        age: 16,
        personality: 'Friendly, gentle, pure, positive',
        personalityVi: 'Thân thiện, dịu dàng, trong sáng, tích cực',
        description: 'A flower fairy with golden hair and butterfly wings. Always carries a gentle smile, with the ability to communicate with animals and control plants.',
        descriptionVi: 'Flora là một tinh linh hoa nổi bật với mái tóc vàng óng và đôi cánh bướm. Luôn mang nụ cười dịu dàng, cô có khả năng giao tiếp với động vật và điều khiển thực vật.',
        images: {
            lv1: '/assets/characters/beamjoy/flora_lv1.png',
            lv2: '/assets/characters/beamjoy/flora_lv2.png',
            lv3: '/assets/characters/beamjoy/flora_lv3.png'
        },
        animation: '/assets/animations/flora.mp4',
        color: '#fbbf24'
    },
    {
        id: 'libana',
        name: 'Libana',
        tribe: 'beamjoy',
        species: 'Guardian Spirit',
        speciesVi: 'Thần hộ mệnh',
        age: '???',
        personality: 'Wise, protective, mysterious',
        personalityVi: 'Thông thái, bảo vệ, bí ẩn',
        description: 'An ancient guardian spirit with mystical powers. Watches over the Beamjoy realm with eternal vigilance.',
        descriptionVi: 'Một vị thần hộ mệnh cổ đại với sức mạnh huyền bí. Bảo vệ vương quốc Beamjoy với sự cảnh giác vĩnh cửu.',
        images: {
            lv1: '/assets/characters/beamjoy/libana_lv1.png',
            lv2: '/assets/characters/beamjoy/libana_lv2.png',
            lv3: '/assets/characters/beamjoy/libana_lv3.png'
        },
        animation: '/assets/animations/libana.mp4',
        color: '#22c55e'
    },
    {
        id: 'myra',
        name: 'Myra',
        tribe: 'beamjoy',
        species: 'Light Warrior',
        speciesVi: 'Chiến binh ánh sáng',
        age: 20,
        personality: 'Bold, righteous, determined',
        personalityVi: 'Dũng cảm, chính nghĩa, quyết tâm',
        description: 'A powerful light warrior who fights for justice and protects the innocent.',
        descriptionVi: 'Một chiến binh ánh sáng mạnh mẽ, chiến đấu cho công lý và bảo vệ những người vô tội.',
        images: {
            lv1: '/assets/characters/beamjoy/myra_lv1.png',
            lv2: '/assets/characters/beamjoy/myra_lv2.png',
            lv3: '/assets/characters/beamjoy/myra_lv3.png'
        },
        animation: '/assets/animations/myra.mp4',
        color: '#a3e635'
    },

    // COREFIRE TRIBE
    {
        id: 'hollow',
        name: 'Hollow',
        tribe: 'corefire',
        species: 'Unicorn',
        speciesVi: 'Unicorn',
        age: 116,
        personality: 'Cheerful, energetic, friendly',
        personalityVi: 'Vui tính, năng động, thân thiện',
        description: 'Despite always looking sleepy, she remains cheerful. Has a flower-shaped mane, wearing a crown, with two adorable large front teeth and dark skin.',
        descriptionVi: 'Cô năng động, luôn trông rất buồn ngủ nhưng vẫn tươi cười. Mái tóc hình hoa trên đầu, đội vương miệng, có hai chiếc răng cửa siêu to trông ngộ nghĩnh.',
        images: {
            lv1: '/assets/characters/corefire/hollow_lv1.png',
            lv2: '/assets/characters/corefire/hollow_lv2.png',
            lv3: '/assets/characters/corefire/hollow_lv3.png'
        },
        animation: '/assets/animations/hollow.mp4',
        color: '#f472b6'
    },
    {
        id: 'kasao',
        name: 'Kasao',
        tribe: 'corefire',
        species: 'Fire Dragon',
        speciesVi: 'Rồng lửa',
        age: 200,
        personality: 'Fierce, loyal, protective',
        personalityVi: 'Dữ dội, trung thành, bảo vệ',
        description: 'A powerful fire dragon warrior who defends the Corefire realm with devastating flames.',
        descriptionVi: 'Một chiến binh rồng lửa mạnh mẽ bảo vệ vương quốc Corefire với ngọn lửa hủy diệt.',
        images: {
            lv1: '/assets/characters/corefire/kasao_lv1.png',
            lv2: '/assets/characters/corefire/kasao_lv2.png',
            lv3: '/assets/characters/corefire/kasao_lv3.png'
        },
        animation: '/assets/animations/kasao.mp4',
        color: '#ef4444'
    },
    {
        id: 'sparky',
        name: 'Sparky',
        tribe: 'corefire',
        species: 'Phoenix',
        speciesVi: 'Phượng hoàng',
        age: '???',
        personality: 'Playful, mischievous, brave',
        personalityVi: 'Vui nhộn, tinh nghịch, dũng cảm',
        description: 'A young phoenix with sparkling flames and endless energy.',
        descriptionVi: 'Một phượng hoàng trẻ với ngọn lửa lấp lánh và năng lượng vô tận.',
        images: {
            lv1: '/assets/characters/corefire/sparky_lv1.png',
            lv2: '/assets/characters/corefire/sparky_lv2.png',
            lv3: '/assets/characters/corefire/sparky_lv3.png'
        },
        animation: '/assets/animations/sparky.mp4',
        color: '#f97316'
    },

    // MINDORA TRIBE
    {
        id: 'acta',
        name: 'Acta',
        tribe: 'mindora',
        species: 'Octopus Spirit',
        speciesVi: 'Tinh linh bạch tuộc',
        age: '???',
        personality: 'Mysterious, intelligent, cunning',
        personalityVi: 'Bí ẩn, thông minh, mưu trí',
        description: 'An enigmatic octopus spirit with psychic tentacles that can read minds and control emotions.',
        descriptionVi: 'Một tinh linh bạch tuộc bí ẩn với xúc tu ngoại cảm có thể đọc tâm trí và điều khiển cảm xúc.',
        images: {
            lv1: '/assets/characters/mindora/acta_lv1.png',
            lv2: '/assets/characters/mindora/acta_lv2.png',
            lv3: '/assets/characters/mindora/acta_lv3.png'
        },
        animation: '/assets/animations/acta.mp4',
        color: '#8b5cf6'
    },
    {
        id: 'coralie',
        name: 'Coralie Starbell',
        tribe: 'mindora',
        species: 'Living Marionette',
        speciesVi: 'Marionette sống',
        age: 16,
        personality: 'Calm, distant, coldly gentle',
        personalityVi: 'Điềm tĩnh và xa cách, dịu dàng lạnh lẽo',
        description: 'A living marionette standing on a slowly rotating music box. When her melody plays, willpower fades, emotions twist, and the listener becomes an obedient puppet.',
        descriptionVi: 'Marionette đứng trên bục nhạc xoay chậm, nơi từng giai điệu mê hoặc len lỏi vào tâm trí. Khi khúc ca vang lên, ý chí dần tan biến, cảm xúc bị bóp méo.',
        images: {
            lv1: '/assets/characters/mindora/coralie_lv1.png',
            lv2: '/assets/characters/mindora/coralie_lv2.png',
            lv3: '/assets/characters/mindora/coralie_lv3.png'
        },
        animation: '/assets/animations/acta.mp4', // Using acta animation as fallback
        color: '#ec4899'
    },
    {
        id: 'mel',
        name: 'Mel',
        tribe: 'mindora',
        species: 'Shadow Walker',
        speciesVi: 'Kẻ đi trong bóng tối',
        age: '???',
        personality: 'Silent, observant, deadly',
        personalityVi: 'Im lặng, quan sát, chết chóc',
        description: 'A shadow walker who moves between dimensions, striking from the darkness.',
        descriptionVi: 'Một kẻ đi trong bóng tối di chuyển giữa các chiều không gian, tấn công từ bóng đêm.',
        images: {
            lv1: '/assets/characters/mindora/mel_lv1.png',
            lv2: '/assets/characters/mindora/mel_lv2.png',
            lv3: '/assets/characters/mindora/mel_lv3.png'
        },
        animation: '/assets/animations/mel.mp4',
        color: '#a855f7'
    },

    // THAROK TRIBE
    {
        id: 'forge',
        name: 'Forge',
        tribe: 'tharok',
        species: 'Blue Monkey',
        speciesVi: 'Khỉ xanh',
        age: 49,
        personality: 'Calm, experienced, authoritative yet humorous',
        personalityVi: 'Điềm tĩnh, từng trải, có uy nhưng vẫn hóm hỉnh và thấu hiểu',
        description: 'A monkey king with distinctive blue-gray fur, wearing a power cloak and wielding a thunder scepter. Possesses superior physical strength combined with strategic intelligence.',
        descriptionVi: 'Một vị vua khỉ với bộ lông xanh xám đặc trưng, khoác áo choàng quyền lực và cầm trượng sấm. Sở hữu sức mạnh thể chất vượt trội kết hợp trí tuệ chiến lược.',
        images: {
            lv1: '/assets/characters/tharok/forge_lv1.png',
            lv2: '/assets/characters/tharok/forge_lv2.png',
            lv3: '/assets/characters/tharok/forge_lv3.png'
        },
        animation: '/assets/animations/forge.mp4',
        color: '#60a5fa'
    },
    {
        id: 'king',
        name: 'King',
        tribe: 'tharok',
        species: 'Royal Guardian',
        speciesVi: 'Vệ sĩ hoàng gia',
        age: 35,
        personality: 'Noble, brave, just',
        personalityVi: 'Cao quý, dũng cảm, công bằng',
        description: 'The royal guardian of Tharok, sworn to protect the realm and its people.',
        descriptionVi: 'Vệ sĩ hoàng gia của Tharok, thề bảo vệ vương quốc và người dân.',
        images: {
            lv1: '/assets/characters/tharok/king_lv1.png',
            lv2: '/assets/characters/tharok/king_lv2.png',
            lv3: '/assets/characters/tharok/king_lv3.png'
        },
        animation: '/assets/animations/king.mp4',
        color: '#3b82f6'
    },
    {
        id: 'tato',
        name: 'Tato',
        tribe: 'tharok',
        species: 'Storm Warrior',
        speciesVi: 'Chiến binh bão tố',
        age: 25,
        personality: 'Fierce, unstoppable, proud',
        personalityVi: 'Dữ dội, không thể ngăn cản, kiêu hãnh',
        description: 'A storm warrior who commands the power of thunder and lightning.',
        descriptionVi: 'Một chiến binh bão tố điều khiển sức mạnh của sấm sét.',
        images: {
            lv1: '/assets/characters/tharok/tato_lv1.png',
            lv2: '/assets/characters/tharok/tato_lv2.png',
            lv3: '/assets/characters/tharok/tato_lv3.png'
        },
        animation: '/assets/animations/tato.mp4',
        color: '#06b6d4'
    }
];

// Helper functions
export const getTribe = (tribeId: TribeId): Tribe | undefined => {
    return tribes.find(t => t.id === tribeId);
};

export const getCharacter = (characterId: string): Character | undefined => {
    return characters.find(c => c.id === characterId);
};

export const getCharactersByTribe = (tribeId: TribeId): Character[] => {
    return characters.filter(c => c.tribe === tribeId);
};

export const getCharacterImage = (characterId: string, level: 1 | 2 | 3): string => {
    const character = getCharacter(characterId);
    if (!character) return '';
    return character.images[`lv${level}`];
};

export const getStageImage = (stage: number, characterId?: string): string => {
    // If character specified, use their level image
    if (characterId) {
        const level = Math.min(stage, 3) as 1 | 2 | 3;
        return getCharacterImage(characterId, level);
    }
    // Default: return a representative character for each stage
    const defaultChars = ['flora', 'hollow', 'coralie', 'forge'];
    const charId = defaultChars[Math.min(stage - 1, 3)];
    const level = Math.min(stage, 3) as 1 | 2 | 3;
    return getCharacterImage(charId, level);
};
