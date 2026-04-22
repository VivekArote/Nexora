import React from 'react';
import { Button, Dropdown, Menu } from 'antd';
import { FilterOutlined } from '@ant-design/icons';

const FilterButton = ({ label, customContent, options = [], onSelect, icon, active, ...buttonProps }) => {
  const menu = (
    <Menu onClick={(info) => onSelect(info.key)}>
      {options.map((option) => (
        <Menu.Item key={option.value}>
          {option.label}
        </Menu.Item>
      ))}
    </Menu>
  );

  return (
    <Dropdown overlay={customContent || menu} trigger={['click']} placement="bottomLeft">
      <Button
        {...buttonProps}
        icon={icon || <FilterOutlined />}
        className={active ? 'filter-btn-active' : ''}
      >
        {label}
      </Button>
    </Dropdown>
  );
};

export default FilterButton;
