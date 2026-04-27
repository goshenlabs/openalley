// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @title Agent Skill Marketplace
/// @notice Publishes and licenses reusable AI agent skills with IPFS package metadata.
contract AgentSkillMarketplace {
    struct Skill {
        uint256 id;
        address payable publisher;
        uint256 price;
        string metadataCid;
        string packageCid;
        string category;
        bool active;
        uint256 licenseCount;
        uint256 createdAt;
        uint256 updatedAt;
    }

    struct License {
        uint256 skillId;
        address buyer;
        uint256 pricePaid;
        uint256 purchasedAt;
        string metadataCid;
        bool active;
    }

    error EmptyCid();
    error EmptyCategory();
    error InvalidSkill();
    error InactiveSkill();
    error AlreadyLicensed();
    error PublisherCannotBuy();
    error IncorrectPayment();
    error NotPublisher();
    error PayoutFailed();

    event SkillPublished(
        uint256 indexed skillId,
        address indexed publisher,
        uint256 price,
        string metadataCid,
        string category
    );
    event SkillUpdated(uint256 indexed skillId, uint256 price, string metadataCid, string packageCid, bool active);
    event SkillLicensePurchased(uint256 indexed skillId, address indexed buyer, uint256 pricePaid);
    event SkillActiveStatusChanged(uint256 indexed skillId, bool active);

    uint256 public nextSkillId = 1;

    mapping(uint256 skillId => Skill) private skills;
    mapping(address publisher => uint256[]) private publishedBy;
    mapping(address buyer => uint256[]) private purchasedBy;
    mapping(uint256 skillId => mapping(address buyer => License)) private licenseOf;
    mapping(uint256 skillId => address[]) private licenseesBySkill;

    bool private locked;

    modifier nonReentrant() {
        require(!locked, "reentrant");
        locked = true;
        _;
        locked = false;
    }

    modifier onlyExistingSkill(uint256 skillId) {
        if (skillId == 0 || skillId >= nextSkillId) revert InvalidSkill();
        _;
    }

    function publishSkill(
        uint256 price,
        string calldata metadataCid,
        string calldata packageCid,
        string calldata category
    ) external returns (uint256 skillId) {
        if (bytes(metadataCid).length == 0 || bytes(packageCid).length == 0) revert EmptyCid();
        if (bytes(category).length == 0) revert EmptyCategory();

        skillId = nextSkillId++;

        skills[skillId] = Skill({
            id: skillId,
            publisher: payable(msg.sender),
            price: price,
            metadataCid: metadataCid,
            packageCid: packageCid,
            category: category,
            active: true,
            licenseCount: 0,
            createdAt: block.timestamp,
            updatedAt: block.timestamp
        });

        publishedBy[msg.sender].push(skillId);

        emit SkillPublished(skillId, msg.sender, price, metadataCid, category);
    }

    function updateSkill(
        uint256 skillId,
        uint256 price,
        string calldata metadataCid,
        string calldata packageCid,
        string calldata category,
        bool active
    ) external onlyExistingSkill(skillId) {
        Skill storage skill = skills[skillId];
        if (skill.publisher != msg.sender) revert NotPublisher();
        if (bytes(metadataCid).length == 0 || bytes(packageCid).length == 0) revert EmptyCid();
        if (bytes(category).length == 0) revert EmptyCategory();

        skill.price = price;
        skill.metadataCid = metadataCid;
        skill.packageCid = packageCid;
        skill.category = category;
        skill.active = active;
        skill.updatedAt = block.timestamp;

        emit SkillUpdated(skillId, price, metadataCid, packageCid, active);
    }

    function setSkillActive(uint256 skillId, bool active) external onlyExistingSkill(skillId) {
        Skill storage skill = skills[skillId];
        if (skill.publisher != msg.sender) revert NotPublisher();

        skill.active = active;
        skill.updatedAt = block.timestamp;

        emit SkillActiveStatusChanged(skillId, active);
    }

    function buyLicense(uint256 skillId) external payable nonReentrant onlyExistingSkill(skillId) {
        Skill storage skill = skills[skillId];
        if (!skill.active) revert InactiveSkill();
        if (skill.publisher == msg.sender) revert PublisherCannotBuy();
        if (licenseOf[skillId][msg.sender].active) revert AlreadyLicensed();
        if (msg.value != skill.price) revert IncorrectPayment();

        skill.licenseCount += 1;
        licenseOf[skillId][msg.sender] = License({
            skillId: skillId,
            buyer: msg.sender,
            pricePaid: msg.value,
            purchasedAt: block.timestamp,
            metadataCid: skill.metadataCid,
            active: true
        });
        purchasedBy[msg.sender].push(skillId);
        licenseesBySkill[skillId].push(msg.sender);

        (bool ok, ) = skill.publisher.call{value: msg.value}("");
        if (!ok) revert PayoutFailed();

        emit SkillLicensePurchased(skillId, msg.sender, msg.value);
    }

    function getSkill(uint256 skillId) external view onlyExistingSkill(skillId) returns (Skill memory) {
        return skills[skillId];
    }

    function getPublishedSkills(address publisher) external view returns (uint256[] memory) {
        return publishedBy[publisher];
    }

    function getPurchasedSkills(address buyer) external view returns (uint256[] memory) {
        return purchasedBy[buyer];
    }

    function getLicense(uint256 skillId, address buyer) external view returns (License memory) {
        return licenseOf[skillId][buyer];
    }

    function getLicensees(uint256 skillId) external view returns (address[] memory) {
        return licenseesBySkill[skillId];
    }

    function hasLicense(uint256 skillId, address buyer) external view returns (bool) {
        return licenseOf[skillId][buyer].active;
    }
}
