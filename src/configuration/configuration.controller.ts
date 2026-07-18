import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ConfigurationService } from './configuration.service';
import { CreateConfigurationDto } from './dto/create-configuration.dto';
import { UpdateConfigurationDto } from './dto/update-configuration.dto';
import { ApiBody, ApiOperation, ApiOkResponse, ApiCreatedResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Configuration')
@Controller('configuration')
export class ConfigurationController {
  constructor(private readonly configurationService: ConfigurationService) { }

  @Post()
  @ApiOperation({ summary: 'Create a new configuration' })
  @ApiBody({ type: CreateConfigurationDto })
  @ApiCreatedResponse({ description: 'The configuration has been successfully created.', type: CreateConfigurationDto })
  create(@Body() createConfigurationDto: CreateConfigurationDto) {
    return this.configurationService.create(createConfigurationDto);
  }


  @Get()
  @ApiOperation({ summary: 'Retrieve the current configuration' })
  @ApiOkResponse({ description: 'Returns the current configuration.', type: CreateConfigurationDto })
  findOne() {
    return this.configurationService.findOne();
  }

  @Patch()
  @ApiOperation({ summary: 'Update the current configuration' })
  @ApiBody({ type: UpdateConfigurationDto })
  @ApiOkResponse({ description: 'The configuration has been successfully updated.', type: UpdateConfigurationDto })
  update(@Body() updateConfigurationDto: UpdateConfigurationDto) {
    return this.configurationService.update(updateConfigurationDto);
  }
}
